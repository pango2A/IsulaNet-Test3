const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

async function chargerDonnees() {
  const reponse = await fetch("data.json", { cache: "no-store" });
  if (!reponse.ok) throw new Error("Impossible de charger data.json");
  return reponse.json();
}

function appliquerCouleurs(data) {
  const racine = document.documentElement;
  if (data.couleurPrincipale) racine.style.setProperty("--color-principal", data.couleurPrincipale);
  if (data.couleurAccent) racine.style.setProperty("--color-accent", data.couleurAccent);
}

function texte(id, valeur) {
  const el = document.getElementById(id);
  if (el) el.textContent = valeur ?? "";
}

function remplirEntete(data) {
  texte("nom-entreprise", data.nomEntreprise);
  texte("nom-entreprise-footer", data.nomEntreprise);
  texte("accroche", data.accroche);
  texte("description", data.description);
  document.title = data.nomEntreprise || "Tabac";

  const ruban = document.getElementById("ribbon-statut");
  if (ruban) {
    const ouvert = !!data.ouvert;
    ruban.textContent = ouvert ? "Ouvert actuellement" : "Fermé actuellement";
    ruban.classList.toggle("ouvert", ouvert);
    ruban.classList.toggle("ferme", !ouvert);
  }
}

function remplirProduits(produits = []) {
  const conteneur = document.getElementById("liste-produits");
  conteneur.innerHTML = "";
  produits.forEach((item) => {
    const carte = document.createElement("article");
    carte.className = "carte-produit" + (item.enAvant ? " en-avant" : "");
    carte.innerHTML = `
      <h3 class="carte-produit__nom"></h3>
      <p class="carte-produit__desc"></p>
      <p class="carte-produit__prix"></p>
    `;
    carte.querySelector(".carte-produit__nom").textContent = item.nom || "";
    carte.querySelector(".carte-produit__desc").textContent = item.description || "";
    carte.querySelector(".carte-produit__prix").textContent =
      typeof item.prix === "number" && item.prix > 0 ? `${item.prix.toFixed(2)} €` : "Sur devis";
    conteneur.appendChild(carte);
  });
}

function remplirHoraires(horaires = {}) {
  const liste = document.getElementById("liste-horaires");
  liste.innerHTML = "";
  JOURS.forEach((jour) => {
    if (!(jour in horaires)) return;
    const li = document.createElement("li");
    li.innerHTML = `<span></span><span></span>`;
    li.children[0].textContent = jour;
    li.children[1].textContent = horaires[jour];
    liste.appendChild(li);
  });
}

function remplirAvis(avis = []) {
  const conteneur = document.getElementById("liste-avis");
  conteneur.innerHTML = "";
  avis.forEach((item) => {
    const carte = document.createElement("article");
    carte.className = "carte-avis";
    const note = Math.max(0, Math.min(5, Number(item.note) || 0));
    carte.innerHTML = `
      <p class="carte-avis__note">${"★".repeat(note)}${"☆".repeat(5 - note)}</p>
      <p class="carte-avis__commentaire"></p>
      <p class="carte-avis__auteur"></p>
    `;
    carte.querySelector(".carte-avis__commentaire").textContent = `« ${item.commentaire || ""} »`;
    carte.querySelector(".carte-avis__auteur").textContent = item.auteur || "";
    conteneur.appendChild(carte);
  });
}

function remplirContact(contact = {}) {
  texte("adresse", contact.adresse);
  texte("telephone", contact.telephone);

  const email = document.getElementById("email");
  if (email) {
    email.textContent = contact.email || "";
    email.href = contact.email ? `mailto:${contact.email}` : "#";
  }

  const site = document.getElementById("site-web");
  if (site) {
    site.textContent = contact.siteWeb || "";
    site.href = contact.siteWeb || "#";
  }
}

async function initialiser() {
  try {
    const data = await chargerDonnees();
    appliquerCouleurs(data);
    remplirEntete(data);
    remplirProduits(data.produits);
    remplirHoraires(data.horaires);
    remplirAvis(data.avis);
    remplirContact(data.contact);
  } catch (erreur) {
    console.error(erreur);
    document.body.innerHTML =
      '<p style="padding:40px;font-family:sans-serif">Erreur de chargement du contenu du site.</p>';
  }
}

initialiser();

// Permet à IsulaNet Studio de rafraîchir l'aperçu sans recharger toute la page
window.addEventListener("message", (evt) => {
  if (evt.data && evt.data.type === "isulanet:refresh") {
    initialiser();
  }
});