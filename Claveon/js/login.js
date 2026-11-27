const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", async event => {
        event.preventDefault();
        const mensagem = document.getElementById("mensagemLogin");
        const botao = formLogin.querySelector('button[type="submit"]');
        botao.disabled = true;
        mensagem.textContent = "Verificando acesso...";
        mensagem.className = "mensagem-pagina";

        try {
            const resposta = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: document.getElementById("emailLogin").value.trim(),
                    senha: document.getElementById("senhaLogin").value
                })
            });
            const resultado = await resposta.json();
            if (!resposta.ok) throw new Error(resultado.mensagem || "Não foi possível entrar.");
            mensagem.textContent = resultado.mensagem;
            mensagem.classList.add("sucesso");
            setTimeout(() => window.location.href = "/index.html", 600);
        } catch (erro) {
            mensagem.textContent = erro.message || "Erro ao realizar login.";
            mensagem.classList.add("erro");
        } finally {
            botao.disabled = false;
        }
    });
}
