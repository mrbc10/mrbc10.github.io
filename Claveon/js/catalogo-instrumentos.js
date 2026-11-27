const listaInstrumentos = document.getElementById("listaInstrumentos");

async function jsonFetch(url, options = {}) {
    const resposta = await fetch(url, options);
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível concluir a operação.");
    return dados;
}
function criarBotao(texto, classe, acao) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = classe;
    botao.textContent = texto;
    botao.addEventListener("click", acao);
    return botao;
}
async function carregarCatalogo() {
    if (!listaInstrumentos) return;
    listaInstrumentos.innerHTML = '<p class="estado-catalogo">Carregando instrumentos...</p>';
    try {
        const [instrumentos, sessao] = await Promise.all([
            jsonFetch("/api/instrumentos"),
            jsonFetch("/api/sessao")
        ]);
        let favoritos = [];
        if (sessao.autenticado) favoritos = await jsonFetch("/api/favoritos");
        listaInstrumentos.innerHTML = "";
        if (!instrumentos.length) {
            listaInstrumentos.innerHTML = '<p class="estado-catalogo">Nenhum instrumento foi cadastrado ainda.</p>';
            return;
        }
        instrumentos.forEach(instrumento => {
            const card = document.createElement("article");
            card.className = "card-instrumento";
            const area = document.createElement("div");
            area.className = "imagem-instrumento";
            if (instrumento.imagem) {
                const img = document.createElement("img");
                img.src = instrumento.imagem; img.alt = instrumento.nome;
                img.addEventListener("error", () => {
                    area.textContent = "Imagem indisponível"; area.classList.add("sem-imagem");
                });
                area.appendChild(img);
            } else {
                area.textContent = "Sem imagem cadastrada"; area.classList.add("sem-imagem");
            }
            const info = document.createElement("div");
            info.className = "informacoes-instrumento";
            const nome = document.createElement("h2"); nome.textContent = instrumento.nome;
            const descricao = document.createElement("p");
            descricao.className = "descricao-instrumento";
            descricao.textContent = instrumento.descricao || "Nenhuma descrição informada.";
            const autor = document.createElement("p");
            autor.className = "responsavel-instrumento";
            autor.textContent = "Cadastrado por: " + (instrumento.usuario?.nome || "Não informado");
            info.append(nome, descricao);
            if (sessao.autenticado) {
                const favoritado = favoritos.some(f => Number(f.id) === Number(instrumento.id));
                const favoritoBtn = criarBotao(favoritado ? "♥ Favoritado" : "♡ Favoritar",
                    "btn-favorito" + (favoritado ? " favoritado" : ""), async () => {
                        favoritoBtn.disabled = true;
                        try {
                            if (favoritoBtn.classList.contains("favoritado")) {
                                await jsonFetch(`/api/favoritos/${instrumento.id}`, { method: "DELETE" });
                                favoritoBtn.classList.remove("favoritado"); favoritoBtn.textContent = "♡ Favoritar";
                            } else {
                                await jsonFetch("/api/favoritos", {
                                    method: "POST", headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ idInstrumento: instrumento.id })
                                });
                                favoritoBtn.classList.add("favoritado"); favoritoBtn.textContent = "♥ Favoritado";
                            }
                        } catch (e) { alert(e.message); }
                        finally { favoritoBtn.disabled = false; }
                    });
                info.appendChild(favoritoBtn);
            } else {
                const aviso = document.createElement("p"); aviso.className = "aviso-login";
                aviso.textContent = "Entre na sua conta para favoritar instrumentos.";
                info.appendChild(aviso);
            }
            info.appendChild(autor);
            if (instrumento.podeGerenciar) {
                const acoes = document.createElement("div"); acoes.className = "acoes-crud";
                acoes.append(
                    criarBotao("Editar", "btn-editar", async () => {
                        const novoNome = prompt("Nome do instrumento:", instrumento.nome);
                        if (novoNome === null) return;
                        const novaDescricao = prompt("Descrição:", instrumento.descricao || "");
                        if (novaDescricao === null) return;
                        const novaImagem = prompt("Caminho ou URL da imagem (deixe vazio para remover):", instrumento.imagem || "");
                        if (novaImagem === null) return;
                        try {
                            await jsonFetch(`/api/instrumentos/${instrumento.id}`, {
                                method: "PATCH", headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ nome: novoNome, descricao: novaDescricao, imagem: novaImagem })
                            });
                            await carregarCatalogo();
                        } catch (e) { alert(e.message); }
                    }),
                    criarBotao("Excluir", "btn-excluir", async () => {
                        if (!confirm(`Tem certeza de que deseja excluir "${instrumento.nome}"? Essa ação também removerá os favoritos associados.`)) return;
                        try {
                            await jsonFetch(`/api/instrumentos/${instrumento.id}`, { method: "DELETE" });
                            await carregarCatalogo();
                        } catch (e) { alert(e.message); }
                    })
                );
                info.appendChild(acoes);
            }
            card.append(area, info);
            listaInstrumentos.appendChild(card);
        });
    } catch (e) {
        listaInstrumentos.innerHTML = "";
        const p = document.createElement("p"); p.className = "estado-catalogo"; p.textContent = e.message;
        listaInstrumentos.appendChild(p);
    }
}
carregarCatalogo();
