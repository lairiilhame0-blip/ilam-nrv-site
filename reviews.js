// Avis transmis par Ilam, sans note ni étoile.
const LIVE_REVIEWS = [
  { name: 'Marjo', paragraphs: [
    "Quand j'ai rencontré Ilam, j'étais à une période compliquée dans ma vie et j'avais commencé à aller à la salle de sport et à pratiquer la musculation seule.",
    "Je me rendais compte que je faisais mal les exercices et aussi qu'il me manquait quelque chose dans ma pratique, car je ne perdais pas de poids. J'avais besoin d'aide.",
    "Ilam m'a beaucoup aidé dans l'alimentation et dans ma pratique sportive. J'ai pu comprendre plein de choses avec ses conseils, tout l'accompagnement chaque semaine, toutes les corrections sur les exercices, et le temps passé derrière les programmes. Elle est patiente, à l'écoute, et elle me pousse à me surpasser et à sortir de ma zone de confort. Elle arrive à cerner mes faiblesses et à savoir comment les travailler. J'ai réussi à aimer des exercices que je fuyais !",
    "Ce n'est pas qu'à travers la perte de poids et la pratique sportive que tout a changé depuis son accompagnement, mais aussi au niveau du mental, de l'état d'esprit, de ma force et de ma confiance en moi.",
    "Voilà mon retour sur les coaching 🫶"
  ] },
  { name: 'Ummu', paragraphs: [
    "Alors, avoir Ilam en tant que coach : c'est se surpasser, être écoutée, sur ce qui vas pas et être conseillé, pour atteindre des objectifs. Et toujours plus"
  ] },
  { name: 'Samira', paragraphs: [
    "Ilam est une coach bienveillante et à l'écoute qui croit en son élève plus que l'élève elle-même; elle est d'une aide précieuse même à distance et toujours disponible.",
    "Elle réajuste ce qui doit l'être en adaptant vraiment à la personne, à ses objectifs, ses éventuelles blessures. C'est un coaching individualisé et personnalisé.",
    "Grâce à elle j'ai pu perdre du poids et retrouver une silhouette plus harmonieuse même si il y a encore du travail.",
    "J'ai pu également me dépasser quand ça a été nécessaire."
  ] },
  { name: 'Sabrina', paragraphs: [
    "Pour ma part, le mois prochain ça fera un an que j’ai commencé les coachings avec toi !",
    "À la base, mon objectif était assez simple : découvrir les machines et apprendre à les utiliser, parce que je n’avais absolument jamais mis les pieds dans une salle de sport et que je pratiquais 0 activité physique. Finalement ton accompagnement m’a apporté bien plus que ce que j’imaginais.",
    "En faite je suis arrivée à une période un peu particulière de ma vie, avec je pense beaucoup de choses à évacuer. D’ailleurs mes premières séances se terminaient souvent en larmes! 🫣🫣 Quelques mois plus tard, je prenais la décision de quitter mon travail 😂😂 et mes objectifs ont complètement évolué.",
    "Au fil des séances avec toi , tu m’as aidée à me dépasser, à découvrir des capacités que je ne soupçonnais pas et surtout à prendre conscience de l’importance de prendre soin de moi. Le tout en répondant à mes milles questions par seance ! 🤨🤪",
    "Blague à part ce qui me marque le plus aujourd’hui c’est de voir à quel point tout ça a changé mon quotidien. Que ce soit en cuisinant, en jardinant ou même pendant les vacances avec mes enfants cet été, je me suis rendu compte que beaucoup de gestes étaient devenus plus simples, plus faciles, plus fluides. Ce sont des petites choses mais qui font une vraie différence au quotidien."
  ] }
];
const AVIS_EN_TETE = ['Mouna', 'Nassima', 'Khadija S.', 'Myriam'];
function addReviewCard(grid, name, paragraphs, first) {
  const card = document.createElement('figure');
  card.className = 'review-card';
  const quote = document.createElement('blockquote');
  paragraphs.forEach((text) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    quote.append(paragraph);
  });
  const caption = document.createElement('figcaption');
  const strong = document.createElement('strong');
  strong.textContent = name;
  caption.append(strong);
  card.append(quote, caption);
  if (first && grid.firstChild) grid.insertBefore(card, grid.firstChild); else grid.append(card);
}
function showReviewSection(section) {
  section.hidden = false;
  const nav = document.querySelector('.main-nav');
  if (nav && !nav.querySelector('a[href="#avis"]')) {
    const link = document.createElement('a');
    link.href = '#avis';
    link.textContent = 'Avis';
    nav.insertBefore(link, nav.querySelector('a[href="#contact"]'));
  }
}
// Avis laissés sur le site : publiés directement (choix d'Ilam, 07/12/2026).
async function loadSiteReviews() {
  const section = document.querySelector('#avis');
  const grid = document.querySelector('#review-grid');
  if (!section || !grid) return;
  try {
    const key = 'sb_publishable_RktySkz4hVgMCdM8EKS4Aw_o5-29vI3';
    const res = await fetch('https://cgpqkeuxdhkydkheqmja.supabase.co/rest/v1/rpc/get_avis', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: '{}'
    });
    if (!res.ok) return;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) return;
    // En tête : les avis qui racontent un vrai changement. Les autres suivent, dans l'ordre d'avant.
    const rang = (r) => { const i = AVIS_EN_TETE.indexOf(String(r.prenom).trim()); return i < 0 ? AVIS_EN_TETE.length : i; };
    const tries = rows.slice().sort((a, b) => rang(a) - rang(b));
    tries.reverse().forEach((r) => addReviewCard(grid, r.prenom, String(r.message).split(/\n+/).filter(Boolean), true));
    showReviewSection(section);
  } catch (e) { /* les avis fixes restent affichés */ }
}
window.loadSiteReviews = loadSiteReviews;
(function () {
  const section = document.querySelector('#avis');
  const grid = document.querySelector('#review-grid');
  if (!section || !grid) return;
  LIVE_REVIEWS.forEach((review) => addReviewCard(grid, review.name, review.paragraphs, false));
  if (LIVE_REVIEWS.length) showReviewSection(section);
  loadSiteReviews();
})();
