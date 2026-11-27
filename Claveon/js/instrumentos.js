const formInstrumento = document.getElementById("formInstrumento");
if (formInstrumento) {
    formInstrumento.addEventListener("submit", async event => {
        event.preventDefault();
        const mensagem = document.getElementById("mensagemInstrumento");
        const botao = formInstrumento.querySelector('button[type="submit"]');
        const dados = {
            nome: document.getElementById("nomeInstrumento").value.trim(),
            descricao: document.getElementById("descricaoInstrumento").value.trim(),
            imagem: document.getElementById("imagemInstrumento").value.trim()
        };
        if (!dados.nome) {
            mensagem.textContent = "Informe o nome do instrumento.";
            mensagem.className = "mensagem erro"; return;
        }
        botao.disabled = true;
        mensagem.textContent = "Cadastrando instrumento...";
        mensagem.className = "mensagem";
        try {
            const resposta = await fetch("/api/instrumentos", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            const resultado = await resposta.json();
            if (!resposta.ok) throw new Error(resultado.mensagem || "Não foi possível cadastrar.");
            formInstrumento.reset();
            mensagem.textContent = resultado.mensagem;
            mensagem.classList.add("sucesso");
        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.classList.add("erro");
            if (erro.message.includes("Faça login")) {
                setTimeout(() => window.location.href = "login.html", 1000);
            }
        } finally { botao.disabled = false; }
    });
}
