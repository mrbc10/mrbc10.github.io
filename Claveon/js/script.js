function abrirContato() {
    const modal = document.getElementById("modalContato");
    if (modal) modal.style.display = "flex";
}
function fecharContato() {
    const modal = document.getElementById("modalContato");
    if (modal) modal.style.display = "none";
}
window.addEventListener("click", event => {
    const modal = document.getElementById("modalContato");
    if (modal && event.target === modal) fecharContato();
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape") fecharContato();
});

async function obterSessao() {
    const resposta = await fetch("/api/sessao");
    if (!resposta.ok) throw new Error("Não foi possível verificar a sessão.");
    return resposta.json();
}
