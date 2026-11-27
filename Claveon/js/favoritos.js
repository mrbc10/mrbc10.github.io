const listaFavoritos = document.getElementById("listaFavoritos");
async function buscarFavoritos() {
    if (!listaFavoritos) return;
    listaFavoritos.innerHTML = '<p class="estado-catalogo">Carregando favoritos...</p>';
    try {
        const resposta = await fetch("/api/favoritos");
        const favoritos = await resposta.json();
        if (!resposta.ok) throw new Error(favoritos.mensagem || "Não foi possível consultar favoritos.");
        listaFavoritos.innerHTML = "";
        if (!favoritos.length) {
            listaFavoritos.innerHTML = '<p class="estado-catalogo">Você ainda não favoritou nenhum instrumento.</p>';
            return;
        }
        favoritos.forEach(instrumento => {
            const card = document.createElement("article"); card.className = "card-instrumento";
            const area = document.createElement("div"); area.className = "imagem-instrumento";
            if (instrumento.imagem) {
                const img = document.createElement("img"); img.src = instrumento.imagem; img.alt = instrumento.nome;
                img.addEventListener("error", () => { area.textContent = "Imagem indisponível"; area.classList.add("sem-imagem"); });
                area.appendChild(img);
            } else { area.textContent = "Sem imagem cadastrada"; area.classList.add("sem-imagem"); }
            const info = document.createElement("div"); info.className = "informacoes-instrumento";
            const nome = document.createElement("h2"); nome.textContent = instrumento.nome;
            const descricao = document.createElement("p"); descricao.className = "descricao-instrumento";
            descricao.textContent = instrumento.descricao || "Nenhuma descrição informada.";
            const remover = document.createElement("button"); remover.type = "button";
            remover.className = "btn-favorito favoritado"; remover.textContent = "♥ Remover dos favoritos";
            remover.addEventListener("click", async () => {
                remover.disabled = true;
                try {
                    const r = await fetch(`/api/favoritos/${instrumento.id}`, { method: "DELETE" });
                    const result = await r.json();
                    if (!r.ok) throw new Error(result.mensagem || "Não foi possível remover.");
                    await buscarFavoritos();
                } catch (e) { alert(e.message); remover.disabled = false; }
            });
            info.append(nome, descricao, remover); card.append(area, info); listaFavoritos.appendChild(card);
        });
    } catch (e) {
        listaFavoritos.innerHTML = "";
        const aviso = document.createElement("p"); aviso.className = "estado-catalogo"; aviso.textContent = e.message;
        listaFavoritos.appendChild(aviso);
        if (e.message.includes("Faça login")) {
            const link = document.createElement("a"); link.href = "login.html"; link.textContent = "Entrar na conta";
            listaFavoritos.appendChild(link);
        }
    }
}
buscarFavoritos();
