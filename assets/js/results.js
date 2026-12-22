// SPDX-License-Identifier: GPL-3.0-or-later

var version = "Version 0.1";

function getQueryVariable(variable) {
  var query = window.location.search.substring(1);
  var vars = query.split("&");
  for (var i = 0; i < vars.length; i++) {
    var pair = vars[i].split("=");
    if (pair[0] == variable) {
      return pair[1];
    }
  }
  return NaN;
}

function setBarValue(name, value) {
  innerel = document.getElementById(name);
  outerel = document.getElementById("bar-" + name);
  outerel.style.width = value + "%";
  innerel.innerHTML = value + "%";
  if (innerel.offsetWidth + 20 > outerel.offsetWidth) {
    innerel.style.visibility = "hidden";
  }
}

function setLabel(val, labels) {
  if (val < 0 || val > 100) return "";
  else if (val < 15) return labels.veryLow;
  else if (val < 30) return labels.moderatelyLow;
  else if (val < 45) return labels.slightlyLow;
  else if (val < 55) return labels.balanced;
  else if (val < 70) return labels.slightlyHigh;
  else if (val < 85) return labels.moderatelyHigh;
  else return labels.veryHigh;
}

platform = getQueryVariable("unit");
dualism = getQueryVariable("spec");
coordination = getQueryVariable("fede");
materialism = getQueryVariable("phil");
dialectic = getQueryVariable("meth");
class_ = getQueryVariable("subj");
revolution = getQueryVariable("radi");
violence = getQueryVariable("mili");
activism = getQueryVariable("focu");
abolition = getQueryVariable("gend");
technology = getQueryVariable("prog");
central = getQueryVariable("stru");
synthesis = (100 - platform).toFixed(1);
unitary = (100 - dualism).toFixed(1);
autonomy = (100 - coordination).toFixed(1);
idealism = (100 - materialism).toFixed(1);
empirical = (100 - dialectic).toFixed(1);
identity = (100 - class_).toFixed(1);
reform = (100 - revolution).toFixed(1);
peaceful = (100 - violence).toFixed(1);
organizing = (100 - activism).toFixed(1);
equality = (100 - abolition).toFixed(1);
nature = (100 - technology).toFixed(1);
loose = (100 - central).toFixed(1);

setBarValue("platform", platform);
setBarValue("synthesis", synthesis);
setBarValue("dualism", dualism);
setBarValue("unitary", unitary);
setBarValue("coordination", coordination);
setBarValue("autonomy", autonomy);
setBarValue("materialism", materialism);
setBarValue("idealism", idealism);
setBarValue("dialectic", dialectic);
setBarValue("empirical", empirical);
setBarValue("class", class_);
setBarValue("identity", identity);
setBarValue("revolution", revolution);
setBarValue("reform", reform);
setBarValue("violence", violence);
setBarValue("peaceful", peaceful);
setBarValue("activism", activism);
setBarValue("organizing", organizing);
setBarValue("abolition", abolition);
setBarValue("equality", equality);
setBarValue("technology", technology);
setBarValue("nature", nature);
setBarValue("central", central);
setBarValue("loose", loose);

function loadJson(path) {
  return fetch(path).then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  });
}

const keyValueGroups = [
  { id: "organisation", axes: ["unit", "spec", "fede"] },
  { id: "theory", axes: ["phil", "meth", "subj"] },
  { id: "praxis", axes: ["radi", "mili", "focu"] },
  { id: "society", axes: ["gend", "prog", "stru"] },
];

const resultScores = {
  unit: Number(platform),
  spec: Number(dualism),
  fede: Number(coordination),
  phil: Number(materialism),
  meth: Number(dialectic),
  subj: Number(class_),
  radi: Number(revolution),
  mili: Number(violence),
  focu: Number(activism),
  gend: Number(abolition),
  prog: Number(technology),
  stru: Number(central),
};

function getKeyValue(candidates, group) {
  let bestCandidate = null;
  let bestDistance = Infinity;

  for (const candidate of candidates) {
    if (!candidate || candidate.category !== group.id) continue;
    if (typeof candidate.name !== "string" || !candidate.name.trim() || !candidate.stats) {
      console.warn(`Skipping invalid key value in category "${group.id}".`, candidate);
      continue;
    }

    const differences = group.axes.map((axis) => {
      const candidateScore = Number(candidate.stats[axis]);
      const resultScore = resultScores[axis];
      if (!Number.isFinite(candidateScore) || !Number.isFinite(resultScore)) return null;
      return Math.pow(candidateScore - resultScore, 2);
    });

    if (differences.some((difference) => difference === null)) {
      console.warn(`Skipping key value with invalid axis scores in category "${group.id}".`, candidate);
      continue;
    }

    const distance = differences.reduce((sum, difference) => sum + difference, 0);
    if (distance < bestDistance) {
      bestCandidate = candidate.name;
      bestDistance = distance;
    }
  }

  return bestCandidate || "Not configured";
}

function wrapKeyValues(context, values, maxWidth) {
  const lines = [];
  let currentLine = "";

  function addWord(word) {
    if (currentLine && context.measureText(`${currentLine} ${word}`).width > maxWidth) {
      lines.push(currentLine);
      currentLine = "";
    }

    while (context.measureText(word).width > maxWidth) {
      let splitAt = word.length;
      while (splitAt > 1 && context.measureText(word.slice(0, splitAt)).width > maxWidth) {
        splitAt--;
      }
      lines.push(word.slice(0, splitAt));
      word = word.slice(splitAt);
    }

    currentLine = currentLine ? `${currentLine} ${word}` : word;
  }

  for (const value of values) {
    const label = String(value).trim();
    if (!label) continue;

    const candidate = currentLine ? `${currentLine} - ${label}` : label;
    if (currentLine && context.measureText(candidate).width > maxWidth) {
      lines.push(`${currentLine} -`);
      currentLine = "";
    } else if (currentLine) {
      currentLine = candidate;
      continue;
    }

    for (const word of label.split(/\s+/)) {
      addWord(word);
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines;
}

function downloadResultImage() {
  const banner = document.getElementById("banner");
  const link = document.createElement("a");
  link.href = banner.src;
  link.download = "AnarchistValues-Results.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function createImage(src, x, y, w, h) {
  img = new Image();
  img.src = src;
  img.onLoad = function () {
    ctx.drawImage(img, x, y, w, h);
  };
}

window.onload = function () {
  const bannerImages = Array.from(document.querySelectorAll(".axis img"));
  const logoImage = new Image();
  const logoLoaded = new Promise((resolve, reject) => {
    logoImage.onload = resolve;
    logoImage.onerror = () => reject(new Error("Failed to load result logo."));
  });
  logoImage.src = "assets/icon.png";

  Promise.all([
    loadJson(`${window.AnarchistI18n.folder()}/axis-labels.json`),
    loadJson(`${window.AnarchistI18n.folder()}/key-values.json`),
    window.AnarchistI18n.ready,
    loadJson("data/key-values.json"),
    loadJson("data/axes.json"),
    loadJson(`${window.AnarchistI18n.folder()}/axes.json`),
    loadJson("data/axis-labels.json"),
    logoLoaded,
    Promise.all(
      bannerImages.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            }),
      ),
    ),
  ])
    .then(([axisLabels, keyValueCandidates, ui, neutralKeyValues, neutralAxes, localizedAxes, axisLabelIds]) => {
      if (!Array.isArray(keyValueCandidates)) {
        throw new Error("Key value data must be a JSON array.");
      }
      const axes = neutralAxes.map((axis) => {
        const localized = localizedAxes.find((candidate) => candidate.id === axis.id);
        return { ...axis, label: localized ? localized.label : axis.id };
      });
      if (!Array.isArray(axisLabelIds) || axisLabelIds.length !== axes.length) {
        throw new Error("Axis label schema is invalid.");
      }

      document.getElementById("unity-label").innerHTML = setLabel(platform, axisLabels.unity);
      document.getElementById("specificity-label").innerHTML = setLabel(dualism, axisLabels.specificity);
      document.getElementById("federalism-label").innerHTML = setLabel(coordination, axisLabels.federalism);
      document.getElementById("philosophy-label").innerHTML = setLabel(materialism, axisLabels.philosophy);
      document.getElementById("methodology-label").innerHTML = setLabel(dialectic, axisLabels.methodology);
      document.getElementById("subject-label").innerHTML = setLabel(class_, axisLabels.subject);
      document.getElementById("radicalness-label").innerHTML = setLabel(revolution, axisLabels.radicalness);
      document.getElementById("militancy-label").innerHTML = setLabel(violence, axisLabels.militancy);
      document.getElementById("focus-label").innerHTML = setLabel(activism, axisLabels.focus);
      document.getElementById("genders-label").innerHTML = setLabel(abolition, axisLabels.genders);
      document.getElementById("progress-label").innerHTML = setLabel(technology, axisLabels.progress);
      document.getElementById("structure-label").innerHTML = setLabel(central, axisLabels.structure);

      const labelIds = {
        platform: "unity-label",
        dualism: "specificity-label",
        coordination: "federalism-label",
        materialism: "philosophy-label",
        dialectic: "methodology-label",
        class: "subject-label",
        revolution: "radicalness-label",
        violence: "militancy-label",
        activism: "focus-label",
        abolition: "genders-label",
        technology: "progress-label",
        central: "structure-label",
      };
      axes.forEach((axis) => {
        const axisElement = document.getElementById("bar-" + axis.leftValueId).closest(".axis");
        const heading = axisElement.previousElementSibling;
        const labelId = labelIds[axis.leftValueId];
        const labelElement = document.getElementById(labelId);
        if (heading && labelElement) {
          const axisSuffix = ui && ui.axis ? ui.axis : "Axis";
          heading.innerHTML =
            `${axis.label} ${axisSuffix}: ` +
            `<span class="weight-300" id="${labelId}">${labelElement.innerHTML}</span>`;
        }
      });

      const categoryCounts = {};
      const keyValueCandidatesWithStats = keyValueCandidates.map((candidate) => {
        categoryCounts[candidate.category] = categoryCounts[candidate.category] || 0;
        const neutralCandidates = neutralKeyValues.filter(
          (neutral) => neutral.category === candidate.category,
        );
        const neutralCandidate = neutralCandidates[categoryCounts[candidate.category]];
        categoryCounts[candidate.category]++;
        return neutralCandidate ? { ...candidate, stats: neutralCandidate.stats } : candidate;
      });

      const keyValues = keyValueGroups.map((group) => getKeyValue(keyValueCandidatesWithStats, group));
      const keyValuesText = keyValues.join(" - ");
      document.getElementById("key-values-label").textContent = keyValuesText;

      var c = document.createElement("canvas");
      c.width = 800;
      c.height = 1500;
      var ctx = c.getContext("2d");
      const prefersDark =
        !document.documentElement.dataset.theme &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const darkMode = document.documentElement.dataset.theme === "dark" || prefersDark;
      const canvasBackground = darkMode ? "#222222" : "#EEEEEE";
      const canvasText = darkMode ? "#EEEEEE" : "#222222";
      const canvasTrack = darkMode ? "#111111" : "#222222";
      ctx.font = "30px Montserrat";
      const keyValueLines = wrapKeyValues(ctx, keyValues, 760);
      const axisStartY = 180 + (keyValueLines.length - 1) * 30;
      c.height = Math.max(1500, axisStartY + (axes.length - 1) * 105 + 165);

      ctx.fillStyle = canvasBackground;
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.fillStyle = canvasText;
      ctx.font = "700 80px Montserrat";
      ctx.textAlign = "left";
      ctx.drawImage(logoImage, 20, 20, 80, 80);
      ctx.font = "30px Montserrat";
      keyValueLines.forEach((line, index) => ctx.fillText(line, 20, 140 + index * 30));

      ctx.font = "300 30px Montserrat";
      ctx.textAlign = "right";
      ctx.fillText("AnarchistValues.github.io", 780, 60);
      ctx.fillText(version, 780, 90);

      ctx.font = "300 24px Montserrat";
      axes.forEach((axis, index) => {
        const y = axisStartY + index * 105;
        const leftScore = parseFloat(document.getElementById(axis.leftValueId).innerHTML) || 0;
        const rightScore = parseFloat(document.getElementById(axis.rightValueId).innerHTML) || 0;

        ctx.fillStyle = canvasTrack;
        ctx.fillRect(120, y, 560, 60);
        ctx.fillStyle = axis.leftColor;
        ctx.fillRect(120, y + 4, 5.6 * leftScore - 2, 52);
        ctx.fillStyle = axis.rightColor;
        ctx.fillRect(682 - 5.6 * rightScore, y + 4, 5.6 * rightScore - 2, 52);

        ctx.fillStyle = canvasText;
        ctx.textAlign = "center";
        ctx.fillText(axis.label, 400, y - 10);
        ctx.textAlign = "left";
        if (leftScore > 30) ctx.fillText(leftScore + "%", 130, y + 38);
        ctx.textAlign = "right";
        if (rightScore > 30) ctx.fillText(rightScore + "%", 670, y + 38);

        ctx.drawImage(document.getElementById("img-" + axis.leftValueId), 20, y - 20, 100, 100);
        ctx.drawImage(document.getElementById("img-" + axis.rightValueId), 680, y - 20, 100, 100);
      });

      document.getElementById("banner").src = c.toDataURL();
      document.getElementById("download-button").disabled = false;
    })
    .catch((error) => {
      console.error("Failed to load result data.", error);
    });
};
