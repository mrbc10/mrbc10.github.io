const formConta = document.getElementById("formConta");
const estadoConta = document.getElementById("estadoConta");
const acoesConta = document.getElementById("acoesConta");
const mensagemConta = document.getElementById("mensagemConta");
const mensagemExcluir = document.getElementById("mensagemExcluirConta");
function mostrar(el, texto, tipo = "") { el.textContent = texto; el.className = "mensagem-pagina " + tipo; }
async function requisicao(url, options = {}) {
    const r = await fetch(url, options); const data = await r.json();
    if (!r.ok) throw new Error(data.mensagem || "Erro na solicitação.");
    return data;
}
async function carregarConta() {
    try {
        const dados = await requisicao("/api/conta");
        document.getElementById("contaNome").value = dados.usuario.nome || "";
        document.getElementById("contaEmail").value = dados.usuario.email || "";
        document.getElementById("contaTelefone").value = dados.usuario.telefone || "";
        estadoConta.hidden = true; formConta.hidden = false; acoesConta.hidden = false;
    } catch (e) {
        estadoConta.textContent = e.message + " ";
        const link = document.createElement("a"); link.href = "login.html"; link.textContent = "Entrar";
        estadoConta.appendChild(link);
    }
}
formConta.addEventListener("submit", async event => {
    event.preventDefault();
    const botao = formConta.querySelector('button[type="submit"]'); botao.disabled = true;
    try {
        const data = await requisicao("/api/conta", {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nome: document.getElementById("contaNome").value.trim(),
                email: document.getElementById("contaEmail").value.trim(),
                telefone: document.getElementById("contaTelefone").value.trim(),
                senhaAtual: document.getElementById("senhaAtual").value,
                novaSenha: document.getElementById("novaSenha").value
            })
        });
        document.getElementById("senhaAtual").value = "";
        document.getElementById("novaSenha").value = "";
        mostrar(mensagemConta, data.mensagem, "sucesso");
    } catch (e) { mostrar(mensagemConta, e.message, "erro"); }
    finally { botao.disabled = false; }
});
document.getElementById("btnSair").addEventListener("click", async () => {
    try { await requisicao("/api/logout", { method: "POST" }); location.href = "login.html"; }
    catch (e) { alert(e.message); }
});
document.getElementById("btnExcluirConta").addEventListener("click", async () => {
    const senha = document.getElementById("senhaExcluir").value;
    if (!senha) { mostrar(mensagemExcluir, "Digite sua senha para confirmar.", "erro"); return; }
    if (!confirm("ATENÇÃO: excluir sua conta é permanente e apagará seus instrumentos, obras e favoritos. Deseja continuar?")) return;
    const botao = document.getElementById("btnExcluirConta"); botao.disabled = true;
    try {
        const data = await requisicao("/api/conta", {
            method: "DELETE", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ senha })
        });
        alert(data.mensagem); location.href = "../index.html";
    } catch (e) { mostrar(mensagemExcluir, e.message, "erro"); }
    finally { botao.disabled = false; }
});
carregarConta();
