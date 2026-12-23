# FerrisMana

Jogo 2D de ação e plataforma estilo Metroidvania, feito com HTML5 Canvas, CSS e JavaScript puro.

## Como jogar
Abra o `index.html` no navegador. Não precisa de servidor nem de instalação.

## Controles
Só teclado (o mouse não é usado). Todas as teclas podem ser trocadas em Controles.
- WASD ou setas: mover e mirar (8 direções para ataques e dash) · Espaço: pular / pulo duplo · Shift: correr
- ↓↓ (duas vezes rápido): rolar, com curta invulnerabilidade · correndo + rolar = escorregar (passa por vãos baixos e permite atacar)
- J: ataque principal, combo de 3 golpes por arma; também correndo, escorregando e no dash. O comando é aceito um pouco antes do fim do golpe e o fim pode ser cancelado com rolar ou dash
- K: arma secundária / defesa · L: dash (recarga no HUD) · I: habilidade de classe · U: magia · R/Tab: trocar magia · H: cura · E: interagir (lojas)
- A carga do ataque (segurar J) começa travada: será liberada por um NPC (etapa 4). No F2 existe a habilidade "Carga do ataque".
- Inimigos avisam antes de atacar com um "!" vermelho e um anel que se fecha.

## Mundo (5 níveis verticais)
Nuvens (machado) · Montanhas (lança e esquiva) · Terra com árvores e castelos (cura) · Caverna (gelo) · Inferno (pulo duplo e fogo). Cada transição entre níveis tem várias entradas, em lugares diferentes. Subir da Terra às Montanhas e às Nuvens exige o pulo duplo.

Inimigos: soldado, arqueiro, golem, morcego (mergulho), mago (tiro triplo e teletransporte), javali (investida) e diabrete (bombas em arco). Chefes principais (3 fases cada, arena própria que se fecha na luta): Dragão das Alturas (nuvens: raios e tempestade), Colosso das Montanhas (armadura de pedra, o machado a quebra), Verme das Profundezas (caverna: escava, cospe ácido e derruba o teto) e Guardião da Forja (inferno: escudo e lava). Com as 4 almas o portão do início abre e leva à arena do Soberano das Almas (4 fases); o golpe final com espada, katana ou adaga, jogando de Sem Classe, libera Cavaleiro, Samurai ou Arqueiro.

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

## Ordem dos altares
Você começa só com o ataque básico. Cada altar só abre depois do anterior, na ordem exata: **Magia de Cura → Pulo Duplo → Lança → Magia de Fogo → Esquiva (Dash) → Magia de Gelo → Machado**. Altar fora de ordem aparece selado com um cadeado. Ao pegar um altar, a habilidade é liberada, aparece a mensagem na tela e o ponto de retorno é salvo. O Pulo Duplo continua sendo necessário para subir às Montanhas e às Nuvens, e o portão do início só abre com as 3 almas.

## Classes
Quatro classes. Só a **Sem Classe** começa liberada; as outras são desbloqueadas (e salvas no navegador) ao derrotar o chefão final com a arma da classe.
- **Sem Classe:** todas as armas (espada, lança, machado, e katana/adaga compradas no Ferreiro; tecla 1 alterna). Habilidades: Troca e Golpe Combinado, Redemoinho de Armas, Ímpeto. Passiva Aprendiz (+15% ouro e XP).
- **Samurai** (katana e kunai): Corte Perfurante, Contra-ataque, Kunai Teleporte. Passiva Lâmina Afiada (15% de crítico).
- **Cavaleiro** (espada e escudo, K defende): Aparo Perfeito, Investida de Escudo, Golpe Sísmico. Passiva Armadura Pesada (-15% de dano).
- **Arqueiro** (adaga em J, arco em K): Chuva de Flechas, Flecha Perfurante, Salto Atirando. Passiva Olho de Águia (+25% de dano das flechas).
I usa a habilidade selecionada e O troca entre as três. O Mestre Aldric (perto do início, tecla E) ensina a Carga do Ataque depois de 8 abates.

## Mini chefes
16 mini chefes espalhados pelos 5 níveis (3 em Nuvens, 3 em Montanhas, 4 na Terra, 3 na Caverna, 3 no Inferno; aparecem como pontos roxos no minimapa). Cada um tem silhueta própria, 3 ataques e um quarto na fúria (abaixo de 50% de vida) e dá uma recompensa permanente: vida, mana, dano, armadura, recarga mais rápida, vampirismo, regeneração de vida ou de mana, ouro. Não dão almas.

## Relevo
Cada nível tem ondulações, vales, picos, mesas com degraus de 2 blocos e montanhas de até 12 blocos com túneis e câmaras com baú raro. Os trechos retos não passam de 50 colunas e nenhum degrau passa de 2 blocos, então tudo que se desce, dá para subir de volta. As escadas entre os 5 níveis, os castelos com salão de passagem e os pontos de entrada continuam validados por `node tools/verificar-mundo.js`.

## Economia e lojas
O mundo tem cerca de 15 mil de ouro (inimigos e baús; baús raros pagam 50% a mais) e tudo na loja custa cerca de 14 mil, então não dá para comprar tudo. Ferreiro: afiar lâminas, armadura e o item da classe. Mago: cristal de mana, poção de mana e pergaminho de recarga. Curandeiro: curar ferimentos, coração robusto e amuleto da fortuna. A loja abre com S ou seta para baixo, salva o ponto de retorno e mostra o saldo e o preço de cada melhoria. Para conferir: `node tools/testar-economia.js`.

## Ajustes finais
- **Sem Classe começa de punhos** (soco rápido, curto e fraco). A Espada (180), a Katana e a Adaga são compradas no Ferreiro; a tecla 1 alterna entre as armas que você tem. O desbloqueio de classe só vem com golpe final de espada, katana ou adaga; com os punhos não libera nada.
- **Pixel art**: o quadro é renderizado em 480x288 (pixel de 2x2, amostragem sem suavização), mapeado para uma paleta fixa de 32 cores, com dithering leve e contorno escuro nas bordas dos objetos. Os textos continuam em resolução cheia.
- **Sprites à mão**: o jogador agora é pixel art desenhado pixel a pixel (js/sprites.js, grade 16x24, contorno preto e 3 tons), com paleta própria por classe e quadros de parado, corrida e pulo. Próximo: inimigos e chefes.
- **Terreno em pixel art** (js/terreno.js): blocos 16x16 gerados por regras de pixel, 4 tons por bioma, contorno, grama/neve/gelo/lava na borda, rampas em degraus de pixel. O filtro final agora só amostra sem suavizar (cores fiéis, sem paleta fixa).
- **Registro de ações (F3)**: painel com as últimas 600 ações (pulo, ataque, dash, dano, mortes, trocas de arma, lojas, erros) e a posição do personagem em cada uma (bioma, coluna, linha, x, y, vida, classe, arma). Botões Copiar e Baixar .txt: cole o texto ao relatar um bug.
- **Habilidades conquistadas**: rolar/escorregar só depois de aprender com a **Mestra Kaori** (100 de ouro, perto do início da Terra); **ataques no ar** (giro, arco da lança, esmagar do machado) vêm de derrotar o **Dragão das Alturas**. Dash e pulo duplo seguem nos altares; carga do ataque com o Mestre Aldric.
- **Rampas**: corrigido o vai-e-vem ao subir/descer (o pé de trás afundava no bloco mais alto). Teste: `node tools/testar-rampas.js`.
- **Personagem redesenhado** (js/sprites.js): sprite maior (24x30 pixels) com cabeça própria por classe (aventureiro com faixa, samurai com coque, cavaleiro com elmo e penacho, arqueiro com capuz e aljava), contorno automático, corrida em 4 quadros, pulo, queda, escorregar (sentado, inclinado, com poeira) e rolagem em bola.
- **Mapa em rede** (js/level.js): níveis de montanha, caverna e inferno são redes de túneis diagonais e salas-bolha em várias alturas, com poços, laços e becos com baú; o minimapa mostra o mapa real. Árvores e decoração em escala do personagem. Inimigos comuns em pixel art (js/inimigos.js). Sem raios de sol. Teste: `node tools/testar-mapa.js`.
