# FerrisMana

Jogo 2D de ação e plataforma estilo Metroidvania, feito com HTML5 Canvas, CSS e JavaScript puro.

## Como jogar
Abra o `index.html` no navegador. Não precisa de servidor nem de instalação.

## Controles
- A/D ou setas: mover
- Espaço, W ou seta para cima: pular (pulo duplo após o altar)
- Shift: dash na direção do mouse (indicador de recarga no HUD)
- Segurar o ataque: carrega o especial da arma (espada 3 s, lança 2 s, machado 5 s); soltar com a carga cheia dispara
- Segurar o ataque e apertar K/botão direito: especial combinado (Corte Largo, Estocada Perfurante ou Impacto Giratório)
- Mouse: mira todos os ataques
- J ou clique esquerdo: ataque básico
- K ou clique direito: arremessar lança ou machado
- L, F ou clique do meio: magia; H: cura direto
- 1, 2, 3 ou Q: trocar arma; R, E ou Tab: trocar magia
- S ou seta para baixo: falar com lojas
- T: voltar ao último ponto salvo; P ou Esc: pausar

## Mundo (5 níveis verticais)
Nuvens (machado) · Montanhas (lança, dash) · Terra com árvores e castelos (cura) · Caverna (gelo) · Inferno (fogo e pulo duplo). Cada transição entre níveis tem várias entradas, em lugares diferentes. Subir da Terra às Montanhas e às Nuvens exige o pulo duplo.

Inimigos: soldado, arqueiro, golem, morcego (mergulho), mago (tiro triplo e teletransporte), javali (investida) e diabrete (bombas em arco). Chefões: Dragão (nuvens), Verme (caverna), Guardião (inferno). Com as 3 almas, o portão no início se abre.

## Rolar, correr e remapear
Rolar: aperte ↓ duas vezes rápido (invulnerável). Atacar rolando = Giro Cortante; atacar logo após rolar = Corte Ascendente. Correr: segure Ctrl. Todas as teclas podem ser trocadas em Controles (menu inicial ou pausa) e ficam salvas no navegador.

## Mundo grande e habilidades
O mundo tem 1400 colunas de largura (10x), com várias escadas entre os níveis, lojas e baús espalhados, minimapa no canto e inimigos mais fortes quanto mais à direita. O dash segue o mouse e tem indicador de recarga. Com a arma carregada, o dash solta um poder reduzido (onda de lâmina, lança de energia ou machado giratório). No ar: espada gira na horizontal, lança faz um arco e machado mergulha no chão com onda de choque.

## Castelos e verificação do mundo
Cada castelo tem um salão de passagem no nível do chão (4 blocos de altura, as duas pontas abertas) e torres sólidas por cima, então nunca bloqueiam o caminho. Os dois lados de cada poço são ligados pelo degrau do topo. Para conferir o mundo, rode `node tools/verificar-mundo.js`: ele valida a conectividade (pulo simples: 3 blocos; pulo duplo: 6 blocos), os castelos, o ponto de entrada, altares e lojas, e simula o personagem atravessando cada castelo. O jogo também confere o mundo ao iniciar e avisa no console se algo estiver errado.

## Painel de debug (F2)
F2 abre e fecha um painel que edita o personagem em tempo real, sem pausar o jogo: status (HP, MP, nível, XP, ouro, níveis de arma, mana e vida), almas dos chefões, todas as habilidades (liga e desliga), invencibilidade, mana infinita, dash sem recarga, curar tudo, eliminar inimigos próximos e teleporte para altares, chefões e qualquer coluna de cada nível. Clique no jogo para devolver o teclado ao personagem.

## Especiais, carga e magias
- **Carga:** segure o botão de ataque. A barra no HUD e o anel no personagem mostram o progresso. Soltar antes do tempo, tomar dano ou trocar de arma cancela. Com a carga cheia, soltar dispara o especial: Onda de Lâmina (espada), Lança de Energia (lança) ou Machado Colossal (machado). O dash com a arma carregada solta uma versão reduzida (menos dano e alcance).
- **Especial combinado:** segurando o ataque, aperte lançar (K ou botão direito). Espada: corte largo em arco com avanço curto. Lança: estocada perfurante com impulso na direção da mira. Machado: giro e impacto no chão com onda de choque que quebra a guarda dos inimigos, com recuo controlado. Tem recarga própria (barra fina no HUD).
- **Magias:** R, E ou Tab alternam Fogo, Gelo, Cura e **Sem Magia**. Com Fogo, os especiais explodem e queimam; com Gelo, soltam estilhaços e deixam os inimigos lentos. A mana da magia é gasta a cada especial infundido; sem mana, o especial sai puro. Com Sem Magia, o botão de magia dispara o especial puro quando a carga está cheia.
- Para testar o combate: `node tools/testar-combate.js`.

## Gráficos
Partículas suaves e números de dano que crescem com o golpe; inimigos redesenhados (soldado, arqueiro, golem, Guardião, Dragão e Verme); grama, flores, cogumelos e cristais brilhantes, chamas e brasas, neve e tufos de nuvem em cada bioma; neblina, raios de sol, aves, esporos e brilho de lava ao fundo; castelos com bandeiras, estandarte e tochas; altares com feixe de luz e anel de runas; brilho nos baús e nas lojas; poeira ao correr e pousar, rastro no dash e no rolamento; efeito de tela ao tomar dano e com vida baixa; HUD com painéis de vidro, barras com brilho e almas como orbes. Para checar o desenho em todos os biomas e estados: `node tools/testar-graficos.js`.
