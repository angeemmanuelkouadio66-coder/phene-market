const $ = s => document.querySelector(s);
const prix = n => n ? n.toLocaleString("fr-FR") + " FCFA" : "Prix à confirmer";
let panier = {}, categorie = "Tout", minuteur;
try { panier = JSON.parse(localStorage.getItem("phene")) || {}; } catch(e) {}
const trouver = id => PRODUITS.find(p => p.id === id);

function info(message){
  $("#info").textContent = message;
  $("#info").classList.add("visible");
  clearTimeout(minuteur);
  minuteur = setTimeout(() => $("#info").classList.remove("visible"), 2500);
}
function articles(){ return Object.entries(panier).filter(([id,q]) => trouver(id) && q > 0); }
function total(){
  const somme = articles().reduce((t,[id,q]) => t + trouver(id).prix * q, 0);
  const inconnu = articles().some(([id]) => !trouver(id).prix);
  return somme.toLocaleString("fr-FR") + " FCFA" + (inconnu ? " + articles à confirmer" : "");
}
function changer(id, n){
  panier[id] = (panier[id] || 0) + n;
  if (panier[id] < 1) delete panier[id];
  localStorage.setItem("phene", JSON.stringify(panier));
  dessinerPanier();
}
function dessinerPanier(){
  $("#compteur").textContent = articles().reduce((t,[,q]) => t + q, 0);
  $("#lignes").innerHTML = articles().length ? "" : "<p>Votre panier est vide.</p>";
  articles().forEach(([id,q]) => {
    const d = document.createElement("div");
    d.className = "ligne";
    d.innerHTML = `<span>${trouver(id).nom}</span><span><button>−</button> ${q} <button>+</button></span>`;
    const [moins, plus] = d.querySelectorAll("button");
    moins.onclick = () => changer(id, -1);
    plus.onclick = () => changer(id, 1);
    $("#lignes").appendChild(d);
  });
  $("#total").textContent = "Total : " + total();
}
function afficher(){
  const mot = $("#recherche").value.toLowerCase();
  const liste = PRODUITS.filter(p => (categorie === "Tout" || p.cat === categorie) && p.nom.toLowerCase().includes(mot));
  $("#produits").innerHTML = liste.length ? "" : "<p>Aucun produit trouvé.</p>";
  liste.forEach(p => {
    const a = document.createElement("article");
    a.innerHTML = `<img src="img/${p.id}.jpg" alt="${p.nom}"><h3>${p.nom}</h3><small>${p.format}</small><p>${prix(p.prix)}</p><button class="btn">Ajouter</button>`;
    const img = a.querySelector("img");
    img.onerror = () => {
      const v = document.createElement("div");
      v.className = "vide";
      v.textContent = p.cat;
      img.replaceWith(v);
    };
    a.querySelector("button").onclick = () => { changer(p.id, 1); info(p.nom + " ajouté au panier"); };
    $("#produits").appendChild(a);
  });
}

["Tout", ...new Set(PRODUITS.map(p => p.cat))].forEach(c => {
  const b = document.createElement("button");
  b.textContent = c;
  b.className = c === categorie ? "actif" : "";
  b.onclick = () => {
    categorie = c;
    [...$("#filtres").children].forEach(x => x.classList.toggle("actif", x === b));
    afficher();
  };
  $("#filtres").appendChild(b);
});
["Abobo","Adjamé","Anyama","Attécoubé","Bingerville","Cocody","Koumassi","Marcory","Plateau","Port-Bouët","Songon","Treichville","Yopougon"]
  .forEach(c => $("#commune").add(new Option(c, c)));

$("#recherche").oninput = afficher;
$("#ouvrir").onclick = () => $("#panier").hidden = false;
$("#retour").onclick = () => $("#panier").hidden = true;
$("#commande").onsubmit = e => {
  e.preventDefault();
  if (!articles().length) return info("Votre panier est vide");
  if (!NUMERO) return info("Démonstration : numéro WhatsApp à configurer");
  const f = new FormData(e.target);
  const liste = articles().map(([id,q]) => `- ${q} x ${trouver(id).nom} (${trouver(id).format})`).join("\n");
  const msg = `Bonjour Phène Market, je commande :\n${liste}\nTotal : ${total()} (hors livraison)\n\nNom : ${f.get("nom")}\nTéléphone : ${f.get("tel")}\nCommune : ${f.get("commune")}\nRepère : ${f.get("repere")}`;
  location.href = `https://wa.me/${NUMERO}?text=${encodeURIComponent(msg)}`;
};
afficher();
dessinerPanier();
