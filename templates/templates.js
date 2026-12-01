(function(){
"use strict";var H=JX.helpers;
var names=["Matchday","Player Card","Lineup","Announcement","Transfer","Goal Celebration","Football Poster"];
JX.register({id:"templates",title:"TEMPLATES",order:5,icon:'<path d="M4 4h16v16H4zM4 9h16M10 9v11"/>',tools:names.map(function(n){return H.tool(n,function(){return Promise.reject(new Error("Modelo PSD não incluído. Adicione um PSD licenciado à pasta templates para habilitar este modelo."));});})});
})();