const formObra = document.getElementById("formObra");
const listaObras = document.getElementById("listaObras");
function mostrarMensagemObra(texto, tipo = "") {
    const el = document.getElementById("mensagemPagina");
    if (el) { el.textContent = texto; el.className = "mensagem-pagina " + tipo; }
}
async function api(url, options = {}) {
    const r = await fetch(url, options); const data = await r.json();
    if (!r.ok) throw new Error(data.mensagem || "Erro na solicitação.");
    return data;
}
if (formObra) {
    formObra.addEventListener("submit", async event => {
        event.preventDefault();
        const botao = formObra.querySelector('button[type="submit"]');
        const dados = {
            titulo: document.getElementById("tituloObra").value.trim(),
            descricao: document.getElementById("descricaoObra").value.trim(),
            imagem: document.getElementById("imagemObra").value.trim()
        };
        botao.disabled = true; mostrarMensagemObra("Publicando obra...");
        try {
            const resultado = await api("/api/obras", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            formObra.reset(); mostrarMensagemObra(resultado.mensagem, "sucesso");
        } catch (e) {
            mostrarMensagemObra(e.message, "erro");
            if (e.message.includes("login")) setTimeout(() => location.href = "login.html", 1000);
        } finally { botao.disabled = false; }
    });
}
async function carregarObrasGaleria() {
    if (!listaObras) return;
    listaObras.innerHTML = '<p class="estado-catalogo">Carregando obras...</p>';
    try {
        const obras = await api("/api/obras");
        listaObras.innerHTML = "";
        if (!obras.length) {
            listaObras.innerHTML = '<p class="estado-catalogo">Ainda não há obras cadastradas. Seja o primeiro a compartilhar uma!</p>';
            return;
        }
        obras.forEach(obra => {
            const card = document.createElement("article"); card.className = "card-obra";
            const area = document.createElement("div"); area.className = "imagem-obra";
            const img = document.createElement("img"); img.src = obra.imagem; img.alt = obra.titulo;
            img.addEventListener("error", () => { area.textContent = "Imagem indisponível"; area.classList.add("sem-imagem"); });
            area.appendChild(img);
            const conteudo = document.createElement("div"); conteudo.className = "conteudo-obra";
            const titulo = document.createElement("h2"); titulo.textContent = obra.titulo;
            const descricao = document.createElement("p"); descricao.textContent = obra.descricao || "Sem descrição.";
            conteudo.append(titulo, descricao);
            if (obra.usuario?.nome) {
                const autor = document.createElement("p"); autor.textContent = "Compartilhado por: " + obra.usuario.nome;
                conteudo.appendChild(autor);
            }
            if (obra.podeGerenciar) {
                const acoes = document.createElement("div"); acoes.className = "acoes-crud";
                const editar = document.createElement("button"); editar.type = "button"; editar.className = "btn-editar"; editar.textContent = "Editar";
                editar.addEventListener("click", async () => {
                    const novoTitulo = prompt("Título da obra:", obra.titulo); if (novoTitulo === null) return;
                    const novaDescricao = prompt("Descrição:", obra.descricao || ""); if (novaDescricao === null) return;
                    const novaImagem = prompt("URL ou caminho da imagem:", obra.imagem); if (novaImagem === null) return;
                    try {
                        await api(`/api/obras/${obra.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ titulo: novoTitulo, descricao: novaDescricao, imagem: novaImagem }) });
                        await carregarObrasGaleria();
                    } catch (e) { alert(e.message); }
                });
                const excluir = document.createElement("button"); excluir.type = "button"; excluir.className = "btn-excluir"; excluir.textContent = "Excluir";
                excluir.addEventListener("click", async () => {
                    if (!confirm(`Deseja realmente excluir a obra "${obra.titulo}"?`)) return;
                    try { await api(`/api/obras/${obra.id}`, { method: "DELETE" }); await carregarObrasGaleria(); }
                    catch (e) { alert(e.message); }
                });
                acoes.append(editar, excluir); conteudo.appendChild(acoes);
            }
            card.append(area, conteudo); listaObras.appendChild(card);
        });
    } catch (e) {
        listaObras.innerHTML = "";
        const p = document.createElement("p"); p.className = "estado-catalogo"; p.textContent = e.message;
        listaObras.appendChild(p);
    }
}
carregarObrasGaleria();
