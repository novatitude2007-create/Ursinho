# O Ursinho Faminto 🐻🍎

Jogo web (HTML5 Canvas + CSS3 + JavaScript) criado especialmente para crianças de 4 anos jogarem na **TV Samsung (Tizen)** ou no computador.

## Como o jogo funciona
- **Início imediato:** sem menus nem leitura necessária.
- **Sem Game Over:** se uma maçã cair no chão, ela desaparece com um *"plop"* suave, sem perda de vidas.
- **Recompensa visual e sonora:** ao pegar uma maçã, toca um som alegre (*"Nhac!"* + sininho), o fundo pisca por `0.2s` e o ursinho comemora.
- **Pote de Mel:** sem números na tela — o pote de mel vai enchendo a cada maçã comida. A cada **10 maçãs**, o pote transborda de alegria com estrelinhas e a velocidade aumenta um pouquinho.

## Controles
- **Controle da TV Samsung:** Setas **Esquerda** e **Direita** (e botão **Voltar** para sair do app na TV).
- **Teclado USB / PC:** Setas `←` / `→` ou `A` / `D`.
- **Gamepad Bluetooth (Xbox / PlayStation):** Direcional (D-pad) ou analógico esquerdo.
- **Mouse / Tela de toque:** segurar o lado esquerdo ou direito da tela.

## Como testar agora no PC
Não precisa instalar servidor nem dependências. Basta abrir o arquivo `index.html` diretamente no Google Chrome (ou Edge).

> **Dica de áudio no navegador:** os navegadores exigem um primeiro toque/clique ou tecla pressionada para liberar o som. Assim que apertar qualquer seta ou clicar na tela, os efeitos sonoros passam a tocar normalmente.

## Como instalar na TV Samsung (Tizen Studio)
1. Instale o **Tizen Studio** (com o pacote **TV Extensions** / Samsung Certificate Extension).
2. Crie um certificado de desenvolvedor Samsung no **Certificate Manager** dentro do Tizen Studio.
3. Importe esta pasta como um projeto **Tizen Web Project** (já inclui `config.xml` e `icon.png`).
4. Ative o **Modo Desenvolvedor** na sua TV Samsung (menu *Apps* -> digite `12345` no controle -> ative *Developer Mode* -> informe o IP do seu PC -> reinicie a TV).
5. Conecte o Tizen Studio ao IP da TV pelo **Device Manager**, gere o pacote `.wgt` e execute **Run As -> Tizen Web Application**.
