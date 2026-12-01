/* Interface do painel */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var logLines = [];
  function log(text) {
    logLines.push(new Date().toLocaleTimeString("pt-BR") + "  " + text);
    if (logLines.length > 60) logLines.shift();
    $("log").textContent = logLines.join("\n");
  }
  var bridge = JX.createBridge(window, { log: log });
  JX.bridge = bridge;
  var connected = false, busy = false, toastTimer;

  var ERRORS = {
    NO_DOCUMENT: "Nenhum documento aberto. Abra ou crie um no Photopea.",
    TIMEOUT: "O Photopea não respondeu a tempo. Confira se há uma janela aberta nele e toque em Reconectar.",
    NOT_EMBEDDED: "Abra o painel como plugin dentro do Photopea.",
    NOT_CONFIRMED: "Operação cancelada: falta confirmação."
  };
  function toast(text, type) {
    $("toast").textContent = text;
    $("toast").dataset.type = type;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $("toast").hidden = true; }, 4500);
  }
  function setStatus(state, text) {
    $("status").dataset.state = state;
    $("status-text").textContent = text;
  }
  function refreshButtons() {
    document.querySelectorAll("[data-needs-connection]").forEach(function (b) { b.disabled = busy || !connected; });
    $("btn-connect").disabled = busy;
  }
  /* Executa uma ação com bloqueio dos botões e tratamento de erro */
  function action(task) {
    if (busy) return;
    busy = true; refreshButtons();
    $("result").hidden = true;
    return task().catch(function (e) {
      if (e.message === "TIMEOUT") { connected = false; setStatus("offline", "Sem resposta do Photopea"); }
      toast(ERRORS[e.message] || "Erro no Photopea: " + e.message, "error");
    }).then(function () { busy = false; refreshButtons(); });
  }
  /* Usa textContent: nomes de camadas nunca são interpretados como HTML */
  function showResult(lines) {
    $("result").replaceChildren.apply($("result"), lines.map(function (line) {
      var div = document.createElement("div");
      div.textContent = line.text;
      div.style.paddingLeft = (line.depth || 0) * 14 + "px";
      return div;
    }));
    $("result").hidden = false;
  }

  function connect() {
    return action(function () {
      connected = false;
      setStatus("connecting", "Conectando ao Photopea…");
      return bridge.run("return app.documents.length;", { needsDocument: false, timeout: 12000 })
        .then(function (count) {
          connected = true;
          setStatus("online", "Conectado ao Photopea");
          log("Conectado. Documentos abertos: " + count);
          toast("Conexão estabelecida.", "success");
        }, function (e) { setStatus("offline", "Sem conexão"); throw e; });
    });
  }

  $("btn-connect").addEventListener("click", connect);
  $("btn-document").addEventListener("click", function () {
    action(function () {
      return bridge.run(
        "var d=app.activeDocument;" +
        "return {name:String(d.name),width:Number(d.width),height:Number(d.height),layers:d.layers.length};"
      ).then(function (d) {
        showResult([
          { text: "Documento: " + d.name },
          { text: "Tamanho: " + Math.round(d.width) + " × " + Math.round(d.height) },
          { text: "Itens no nível principal: " + d.layers }
        ]);
        toast("Documento lido.", "success");
      });
    });
  });
  $("btn-layers").addEventListener("click", function () {
    action(function () {
      return bridge.run(
        "var out=[],cut=false;" +
        "function walk(list,depth){for(var i=0;i<list.length;i++){" +
        "if(out.length>=300){cut=true;return;}" +
        "var l=list[i];var group=l.typename==='LayerSet';" +
        "out.push({name:String(l.name),visible:!!l.visible,group:group,depth:depth});" +
        "if(group){walk(l.layers,depth+1);}}}" +
        "walk(app.activeDocument.layers,0);return {items:out,cut:cut};"
      ).then(function (r) {
        var lines = r.items.map(function (l) {
          return { depth: l.depth, text: (l.group ? "▸ " : "• ") + l.name + (l.visible ? "" : " (oculta)") };
        });
        if (r.cut) lines.push({ text: "Lista limitada a 300 itens." });
        showResult(lines.length ? lines : [{ text: "Nenhuma camada encontrada." }]);
        toast("Camadas lidas.", "success");
      });
    });
  });

  JX.categories.sort(function (a, b) { return a.order - b.order; }).forEach(function (category) {
    var details = document.createElement("details");
    details.className = "card";
    var ready = category.tools.filter(function (t) { return t.run; }).length;
    details.innerHTML = '<summary><svg viewBox="0 0 24 24" aria-hidden="true">' + category.icon +
      '</svg><span>' + category.title + '</span><span class="count">' + ready + "/" + category.tools.length +
      ' ativas</span></summary><div class="grid"></div>';
    category.tools.forEach(function (tool) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn tool";
      button.textContent = tool.name;
      if (tool.run) {
        button.setAttribute("data-needs-connection", "");
        button.addEventListener("click", function () {
          action(function () { return tool.run({ bridge: bridge }).then(function (m) { toast(m, "success"); }); });
        });
      } else {
        button.disabled = true;
        var small = document.createElement("small");
        small.textContent = "Em breve · Etapa " + tool.stage;
        button.appendChild(small);
      }
      details.querySelector(".grid").appendChild(button);
    });
    $("categories").appendChild(details);
  });

  $("btn-copy-log").addEventListener("click", function () {
    var text = navigator.userAgent + "\n" + logLines.join("\n");
    Promise.resolve().then(function () { return navigator.clipboard.writeText(text); }).then(
      function () { toast("Diagnóstico copiado.", "success"); },
      function () { $("log").textContent = text; toast("Cópia bloqueada. Selecione o texto manualmente.", "error"); });
  });

  if (bridge.embedded) {
    $("embedded").hidden = false;
    connect();
  } else {
    setStatus("offline", "Fora do Photopea");
    $("standalone").hidden = false;
    if (location.protocol === "https:") {
      var base = new URL(".", location.href).href;
      var config = { environment: { plugins: [{
        name: "JOHNXGG Sports Design", url: base + "index.html", icon: "===" + base + "assets/icons/icon.png"
      }] } };
      $("open-photopea").href = "https://www.photopea.com#" + encodeURIComponent(JSON.stringify(config));
    } else {
      $("open-photopea").hidden = true;
      $("https-warning").hidden = false;
    }
  }
  refreshButtons();
})();
