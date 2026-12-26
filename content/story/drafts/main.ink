VAR tried_fight = 0
VAR bioprocess_solve = false
VAR balcony_style = ""
VAR twilight_stance = ""
VAR music_vibe = ""
VAR score_bio = 0
VAR score_son = 0
VAR score_caos = 0

VAR seen_genocide_fakeout = false
VAR seen_exile_fakeout = false
VAR seen_twilight_fakeout = false

VAR soren_following = false
VAR festa_liberada = false
VAR bruno_scare_count = 0
VAR molly_pets = 0
VAR wave_attempts = 0
VAR sparkle_checks = 0
VAR gifts_opened = 0

-> prologo_12jan

=== prologo_12jan ===
#zone:zona1 #bgm:praia_12jan #speaker:narrador #expr:none
12 de Janeiro. A areia ainda guarda o sol da tarde enquanto o vento traz cheiro de sal. #pause:250
Você é <gold>Nathália</gold> — estudante de Bioprocessos, curiosa por natureza e dona deste dia.
#speaker:nathalia #expr:calma #voice:nathalia
Hmm... um kit de campo na canga e pegadas na areia? Isso tem cara de missão.
-> z1_livre

=== z1_livre ===
#bgm:praia_12jan #speaker:narrador #expr:none
Você caminha pela Praia Ensolarada de 12 de Janeiro.
+ [Examinar o Save Point (12/01)] -> z1_save_point
+ [Abrir a Mochila de Bioprocessos] -> z1_mochila_bioprocessos
+ [Seguir as pegadas até a Coruja de Elmo] -> z1_encontro_soren
+ [Checar a restinga (algo se mexeu!)] -> z1_restinga_pokemon
+ [Andar contra as ondas do mar] -> z1_tentar_fugir_mar
+ [Caminhar livremente pelo mapa] -> END

=== z1_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — 12 DE JANEIRO</gold>.
O som das ondas e a certeza de que hoje você não precisa passar o dia sozinha enchem você de calma.
HP restaurado. Arquivo salvo na maré.
-> z1_livre

=== z1_mochila_bioprocessos ===
#sfx:pipette_click #speaker:nathalia #expr:curiosa #voice:nathalia
Minha mochila de campo! <cyan>Micropipeta P200</cyan>, <cyan>Meio Marinho 20 g/L NaCl</cyan> e autoindutor <cyan>AHL</cyan>.
#speaker:narrador #expr:none
Tudo pronto para testar uma cultura de <cyan>Aliivibrio fischeri</cyan> se o mar estiver apagado.
-> z1_livre

=== z1_restinga_pokemon ===
#sfx:pokemon_flash #fx:flash #speaker:narrador #expr:none
Um vulto redondo e emplumado salta do capim!
<gold>BIOPÉDEX #012 (Reg. 12/01)</gold>: Um <gold>Rowlet</gold> dorminhoco divide o galho com um Eevee e um Pikachu!
#speaker:nathalia #expr:calma #voice:nathalia
Rowlet olhando sério para mim como se fosse o orientador da iniciação científica.
#speaker:narrador #expr:none
O Pikachu solta uma faísca educada de "feliz aniversário" e volta a cochilar.
-> z1_livre

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts < 3:
    #sfx:menu #speaker:narrador #expr:none
    A água gelada molha seus tornozelos. Tem algo brilhando mais adiante na costa!
    -> z1_livre
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        #sfx:doom_chord #fx:exile_fakeout #speaker:narrador #expr:none
        <shake>ATENÇÃO!</shake> Você tentou fugir pela maré três vezes seguidas!
        <gold>FINAL SECRETO #2: EXÍLIO MARÍTIMO</gold>.
        #speaker:soren #expr:juiz #voice:soren
        Não dá para fugir de um parabéns, Nathália! Nem o Pikachu deixaria!
        #sfx:tape_rewind #speaker:narrador #expr:none
        A maré devolve seus chinelos gentilmente para a areia seca.
        -> z1_livre
    - else:
        #speaker:soren #expr:solene #voice:soren
        As ondas continuam dizendo: "hoje a festa é sua, volte para a trilha".
        -> z1_livre
    }
}

=== z1_encontro_soren ===
#sfx:quorum_chime #speaker:soren #expr:solene #voice:soren
Halt, viajante de 12 de janeiro! Eu sou <gold>Soren</gold>, Guardião de Ga'Hoole!
#pause:250
#speaker:soren #expr:feliz #voice:soren
Ou pelo menos estou tentando manter a pose solene... mas a maresia faz cócegas no meu elmo.
#speaker:nathalia #expr:calma #voice:nathalia
Soren?! Você veio mesmo! Posso fazer carinho nessas penas douradas?
#speaker:soren #expr:afetuoso #voice:soren
<wave>S-só um pouquinho na cabeça...</wave> Ei! O combinado é eu ser sua escolta!
~ soren_following = true
#speaker:narrador #expr:none
<gold>Soren</gold> agora voa e caminha ao seu lado pela jornada inteira!
Logo adiante, <gold>Gylfie</gold>, <gold>Digger</gold> e o velho <gold>Ezylryb</gold> acenam da duna.
-> z1_bando_gahoole

=== z1_bando_gahoole ===
#speaker:ezylryb #expr:sabio #voice:ezylryb
Escute bem, Nathália: quem voa por obrigação esquece o vento. Hoje você voa <calm>com a moela</calm>.
#speaker:soren #expr:feliz #voice:soren
Gylfie já decorou todas as estrelas de hoje e Digger cavou um mapa até a neblina!
+ [Seguir com Soren para a Costa de La Push] -> zona2_entrada

=== zona2_entrada ===
#zone:zona2 #bgm:la_push_78bpm_dm #speaker:narrador #expr:none
Você e Soren cruzam a placa de madeira gasta: <gold>TREATY LINE — LA PUSH</gold>.
A areia clara dá lugar a pinheiros altos, troncos de driftwood e neblina prateada.
#speaker:soren #expr:juiz #voice:soren
Espera... por que tem um livro de capa escura chamado "Twilight"? Eu conheço um Twilight!
#speaker:narrador #expr:none
Uma coruja cinzenta enorme pisca de um galho, indignada por dividir o nome com vampiros que brilham.
-> z2_livre

=== z2_livre ===
#bgm:la_push_78bpm_dm #speaker:narrador #expr:none
A neblina de La Push envolve a praia. O pulso da maré bate a exatos <cyan>78 BPM em Ré menor</cyan>.
+ [Ler a placa Treaty Line] -> z2_treaty_line
+ [Inspecionar o brilho suspeito entre os pinheiros] -> z2_brilho_neblina
+ [Conversar na fogueira com Bella, Edward, Jacob e Alice] -> z2_turma_lapush
+ [Examinar a Garrafa de Klein de vidro marinho] -> z2_garrafa_klein
+ { twilight_stance != "" } [Aproximar-se da Maré Apagada com Soren e Ezylryb] -> encontro_soren_mare
+ [Caminhar livremente pelo mapa] -> END

=== z2_treaty_line ===
#speaker:nathalia #expr:curiosa #voice:nathalia
"Treaty Line — La Push." Só falta tocar uma trilha indie bem melancólica enquanto chove.
#speaker:soren #expr:feliz #voice:soren
Pelo menos aqui as corujas não precisam de guarda-chuva!
-> z2_livre

=== z2_brilho_neblina ===
~ sparkle_checks += 1
{ sparkle_checks < 3:
    #sfx:menu #speaker:narrador #expr:none
    Um brilho suspeito pisca entre os pinheiros úmidos... parece purpurina cinematográfica de 2008.
    -> z2_livre
- else:
    { not seen_twilight_fakeout:
        ~ seen_twilight_fakeout = true
        #sfx:doom_chord #fx:twilight_tint #speaker:narrador #expr:none
        <cyan>FINAL SECRETO #3: SESSÃO DA TARDE ETERNA</cyan>!
        A tela inteira ganha um filtro azul-esverdeado dramático de 2008!
        #speaker:lapush #expr:turma #voice:lapush
        Jacob: "It's La Push, baby! Você realmente deu CHECK três vezes na neblina!"
        #speaker:soren #expr:juiz #voice:soren
        Se um vampiro começar a brilhar na frente do meu elmo, eu não respondo por mim.
        #sfx:tape_rewind #fx:clear_tint #speaker:narrador #expr:none
        O filtro dramático desliga com um estalo gentil.
        -> z2_livre
    - else:
        #speaker:narrador #expr:none
        A neblina já entendeu a piada de 2008 e apenas brilha discretamente.
        -> z2_livre
    }
}

=== z2_turma_lapush ===
#speaker:lapush #expr:turma #voice:lapush
Jacob: "It's La Push, baby! Que bom que você veio, Nathália!"
#speaker:lapush #expr:turma #voice:lapush
Charlie: "Trouxe casaco para essa neblina, filha? Aqui o vento engana."
#speaker:lapush #expr:turma #voice:lapush
Alice: "Eu quase dei spoiler da surpresa do píer... mas prometi ao Bruno guardar segredo!"
Qual é a sua reação diante de La Push?
+ [Abraçar a nostalgia: "Eu reveria todos os filmes rindo e feliz!"]
    ~ twilight_stance = "nostalgic"
    #speaker:nathalia #expr:calma #voice:nathalia
    Pode julgar à vontade, mas essa neblina tem um conforto absurdo.
    -> z2_livre
+ [Zoar com carinho: "Essa neblina pede filtro verde de 2008 e pipoca!"]
    ~ twilight_stance = "roast"
    #speaker:nathalia #expr:calma #voice:nathalia
    Eu amo esse caos adolescente. Só faltou a trilha dramática no talo!
    -> z2_livre

=== z2_garrafa_klein ===
#sfx:quorum_chime #speaker:nathalia #expr:curiosa #voice:nathalia
Uma <cyan>Garrafa de Klein</cyan> esculpida em vidro marinho! O lado de dentro e o de fora são contínuos.
#speaker:soren #expr:afetuoso #voice:soren
Igual a memórias boas: quanto mais a maré envolve, mais a gente sente dentro e fora ao mesmo tempo.
-> z2_livre

=== encontro_soren_mare ===
#battle:soren #sfx:pokemon_flash #fx:flash #bgm:la_push_78bpm_dm #speaker:narrador #expr:none
A beira-mar está escura. Milhões de <cyan>Aliivibrio fischeri</cyan> dormem na água salina sem brilho.
#speaker:ezylryb #expr:sabio #voice:ezylryb
Soren, mostre a ela o que acontece quando alguém pensa que precisa iluminar o oceano sozinha.
#speaker:soren #expr:solene #voice:soren
Sem pressão, Nathália! É só um treino de voo na neblina. O que você faz?
-> menu_batalha_mare

=== menu_batalha_mare ===
+ [ITEM: Micropipeta P200 + AHL (Quórum)] -> rota_bioprocessos
+ [ACT: Ajustar o elmo do Soren e elogiar a equipe] -> rota_intuitiva_act
+ [FIGHT: Tentar cutucar o elmo do Soren] -> rota_fight_curiosa

=== rota_bioprocessos ===
~ bioprocess_solve = true
#sfx:pipette_click #fx:cyan_ripple #speaker:narrador #expr:none
Você calibra <cyan>200 µL de autoindutor AHL</cyan> no Meio Marinho 20 g/L!
#pause:250
O sistema LuxI/LuxR dispara o operon <cyan>luxCDABEG</cyan>! A costa inteira acende em <cyan>450–490 nm</cyan>!
#speaker:soren #expr:feliz #voice:soren
Pelos céus de Ga'Hoole! Você acendeu o mar inteiro com ciência!
#speaker:ezylryb #expr:sabio #voice:ezylryb
<calm>Viu só? Uma célula sozinha não tem defeito nenhum. Ela só estava esperando o quórum certo.</calm>
#speaker:soren #expr:afetuoso #voice:soren
E hoje à noite ninguém aqui vai deixar você brilhar sozinha. Vamos para as ruínas!
-> zona3_entrada

=== rota_intuitiva_act ===
#speaker:soren #expr:afetuoso #voice:soren
Ei, ei! Cuidado com o elmo polido! ...Mas valeu pelo carinho nas penas.
#speaker:narrador #expr:none
Um primeiro clarão de <cyan>Noctiluca scintillans</cyan> acende a espuma da maré!
<gold>MERCY</gold> liberado: seguir pela costa iluminada!
-> zona3_entrada

=== rota_fight_curiosa ===
~ tried_fight += 1
{ tried_fight == 1:
    #sfx:metal_clink #speaker:soren #expr:juiz #voice:soren
    ...Sério mesmo? Você clicou em FIGHT no seu próprio aniversário de 12 de janeiro?
    #speaker:soren #expr:solene #voice:soren
    Vou anotar como "curiosidade de laboratório". Tenta de novo!
    -> menu_batalha_mare
- else:
    { not seen_genocide_fakeout:
        ~ seen_genocide_fakeout = true
        #sfx:doom_chord #fx:genocide_fakeout #speaker:soren #expr:juiz #voice:soren
        Duas vezes?! Certo! Ativando protocolo dramático!
        #pause:300
        #speaker:narrador #expr:none
        <gold>FINAL SECRETO #1: ROTA GENOCIDA DE ANIVERSÁRIO (Violência: 0,001%)</gold>.
        #sfx:tape_rewind #speaker:soren #expr:feliz #voice:soren
        Brincadeira! Rebobinei a fita. Agora o botão FIGHT se chama <gold>SÓ OLHANDO</gold>!
        -> menu_batalha_mare
    - else:
        #speaker:soren #expr:juiz #voice:soren
        Já colei fita crepe no botão FIGHT, Nathália. Nem tenta!
        -> menu_batalha_mare
    }
}

=== zona3_entrada ===
#zone:zona3 #bgm:belle_epoque_warpaint #fx:cutscene_belle_epoque #speaker:narrador #expr:none
Degraus de pedra medieval sobem até um pavilhão <gold>Belle Époque</gold> de ferro forjado e lampiões âmbar.
No ar, guitarras com delay hipnótico encontram o calor de um palco acústico.
-> z3_livre

=== z3_livre ===
#bgm:belle_epoque_warpaint #speaker:narrador #expr:none
Você explora o Pavilhão Belle Époque com Soren logo atrás.
+ [Olhar a mureta da Lagartixa Cineasta & Pôster do Glória] -> z3_lagartixa_gloria
+ [Ir até o Palco Acústico: Astra Centauri & Warpaint] -> z3_palco_bandas
+ { music_vibe != "" } [Subir para a Sacada de Romeu & Julieta] -> encontro_sacada
+ [Caminhar livremente pelo mapa] -> END

=== z3_lagartixa_gloria ===
#sfx:menu #speaker:narrador #expr:none
Na mureta de pedra, uma lagartixa simpática segura uma mini-claquete escrito <gold>"Lagartixa Filmes"</gold>.
Ao lado, um pôster de papel amarelado anuncia: <cyan>"Cidade Baixa — Bar Glória — 78 BPM"</cyan>.
#speaker:soren #expr:feliz #voice:soren
Acho que ela quer gravar o seu sorriso quando chegarmos ao píer!
-> z3_livre

=== z3_palco_bandas ===
#speaker:astra #expr:banda #voice:astra
Álvaro & Caetano (Astra Centauri): "E aí, Nathália! Trazendo <cyan>Garrafa de Klein</cyan> direto da Cidade Baixa!"
#speaker:warpaint #expr:banda #voice:warpaint
Emily & Jenny Lee (Warpaint): "<wave>Esse baixo hipnótico de Common Blue é para a sua noite na praia.</wave>"
Qual som você pede para embalar a festa no píer?
+ [Pedir Astra Centauri ("Garrafa de Klein" 78 BPM em Ré menor)]
    ~ music_vibe = "astra"
    #speaker:astra #expr:banda #voice:astra
    Fechado! E lembra de <wave>Pelas Minhas Mãos</wave>: o tempo corre, então a gente faz ele brilhar hoje!
    -> z3_livre
+ [Pedir Warpaint ("Undertow" & "Common Blue")]
    ~ music_vibe = "warpaint"
    #speaker:warpaint #expr:banda #voice:warpaint
    <wave>Luz baixa, maré calma e guitarras sonhando com você.</wave>
    -> z3_livre
+ [Pedir as duas bandas juntas num medley histórico!]
    ~ music_vibe = "both"
    #speaker:astra #expr:banda #voice:astra
    Porto Alegre encontra Los Angeles no píer de 12 de janeiro! Isso vai ser épico!
    -> z3_livre

=== encontro_sacada ===
#battle:balcony #sfx:pokemon_flash #speaker:romeu #expr:dramatico #voice:romeu
<shake>Ó! Que luz irrompe nesta sacada medieval?</shake> Ah, é a Nathália! Feliz aniversário!
#speaker:julieta #expr:sonhadora #voice:julieta
Mercúcio queria fazer um discurso de três horas, e a Ama insistiu em trazer doces.
#speaker:romeu #expr:dramatico #voice:romeu
Mas como descer da sacada para a festa sem um terceiro ato trágico?!
Como você dirige a cena na sacada?
+ [ACT: Sugerir um verso gentil à lua (Poético)]
    ~ balcony_style = "poetic"
    #speaker:julieta #expr:sonhadora #voice:julieta
    <calm>"Ninguém aqui veio para tragédia — hoje celebramos a sorte de dividir o mesmo tempo."</calm>
    -> z3_pos_sacada
+ [ACT: Apontar a escada de 3 degraus logo ao lado (Pragmático)]
    ~ balcony_style = "pragmatic"
    #speaker:romeu #expr:dramatico #voice:romeu
    ...Havia uma escada o tempo todo?! Benvólio, finja que não viu isso!
    -> z3_pos_sacada
+ [ACT: Aplaudir de pé e jogar confete no palco (Caótico)]
    ~ balcony_style = "chaotic"
    #speaker:julieta #expr:sonhadora #voice:julieta
    <shake>Mercúcio está sambando no confete!</shake> Melhor final da história do teatro!
    -> z3_pos_sacada

=== z3_pos_sacada ===
#speaker:soren #expr:afetuoso #voice:soren
O portão do Píer Estrelado se abriu lá embaixo... tem alguém esperando com presentes e olhos amarelos!
+ [Entrar no Píer Estrelado de 12 de Janeiro] -> zona4_entrada

=== zona4_entrada ===
#zone:zona4 #bgm:pier_quorum #fx:cutscene_pier_12jan #speaker:narrador #expr:none
Lanternas douradas balançam sobre o mar em <cyan>azul bioluminescente</cyan>.
O píer está repleto de <gold>caixas de presentes embaladas</gold>, fitas coloridas e música no ar!
#speaker:bruno #expr:emocionado #voice:bruno
Nathália! Você chegou! Demorou só uma aventura inteira para cruzar a praia!
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau~!</wave>
#speaker:narrador #expr:none
Uma gata preta de olhos amarelos brilhantes — <gold>Molly</gold> — equilibra-se no topo de uma caixa de presente!
Ao redor do píer, Soren, as bandas, a turma de La Push, Romeu & Julieta e dezenas de lanternas brilham.
#speaker:bruno #expr:sorrindo #voice:bruno
E olha ao redor: além da gente, essas luzes todas são dos seus <cyan>futuros amigos</cyan>.
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Você contou que não fazia festa desde criança... mas hoje o quórum inteiro veio por você.</calm>
-> z4_discurso_final

=== z4_discurso_final ===
~ score_bio = 0
~ score_son = 0
~ score_caos = 0
{ tried_fight == 0:
    ~ score_bio += 1
}
{ bioprocess_solve:
    ~ score_bio += 4
}
{ balcony_style == "pragmatic":
    ~ score_bio += 3
}
{ music_vibe == "astra" or music_vibe == "both":
    ~ score_bio += 1
}
{ balcony_style == "poetic":
    ~ score_son += 4
}
{ twilight_stance == "nostalgic":
    ~ score_son += 2
}
{ music_vibe == "warpaint" or music_vibe == "both":
    ~ score_son += 2
}
{ seen_twilight_fakeout and twilight_stance == "nostalgic":
    ~ score_son += 1
}
{ tried_fight == 1:
    ~ score_caos += 1
}
{ tried_fight >= 2:
    ~ score_caos += 3
}
{ balcony_style == "chaotic":
    ~ score_caos += 3
}
{ twilight_stance == "roast":
    ~ score_caos += 1
}
{ seen_exile_fakeout:
    ~ score_caos += 2
}
{ seen_twilight_fakeout and twilight_stance == "roast":
    ~ score_caos += 1
}
#speaker:soren #expr:afetuoso #voice:soren
{ score_bio >= score_son and score_bio >= score_caos:
    Título da Noite: <gold>Guardiã da Costa & Mente Bioluminescente</gold>!
- else:
    { score_son >= score_caos:
        Título da Noite: <gold>Sonhadora da Belle Époque</gold>!
    - else:
        Título da Noite: <gold>Aniversariante do Caos Carismático</gold>!
    }
}
Antes dos presentes, um último desafio aparece no centro da mesa!
-> encontro_bolo_chefe

=== encontro_bolo_chefe ===
#battle:cake #sfx:pokemon_flash #speaker:narrador #expr:none
<gold>BOLO-CHEFE "SOPRO DE VELAS"</gold> exala baunilha e carinho ameaçadoramente!
Faíscas douradas formam um coração quente ao redor da sua ALMA.
+ [ACT: Fazer o pedido de 12 de Janeiro e MERCY: Assoprar as Velas!] -> camara_descompressao

=== camara_descompressao ===
#sfx:candle_blow #bgm:mare_respiro #fx:decompression_tide #speaker:narrador #expr:none
Você assopra as velas. Os confetes descansam suavemente sobre a madeira do píer.
Por alguns segundos, resta apenas o som das ondas e um arpejo lento e sincero na noite.
#pause:400
#speaker:soren #expr:afetuoso #voice:soren
<calm>O tempo insiste em escorrer pelas mãos... por isso celebrar você hoje faz tudo brilhar.</calm>
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Feliz 12 de janeiro, Nathália. Eu e a Molly guardamos isto especialmente para você.</calm>
#speaker:molly #expr:ronronando #voice:molly
<wave>Prrrrr... miau.</wave>
~ festa_liberada = true
#screen:envelope_3d
-> festa_livre_hub

=== festa_livre_hub ===
#bgm:pier_quorum #speaker:narrador #expr:none
<gold>FESTA LIVRE NO PÍER</gold>: Caminhe, desembrulhe os presentes e brinque com todo mundo!
+ [Falar / Brincar com Bruno] -> festa_bruno
+ [Falar / Brincar com Molly] -> festa_molly
+ [Falar / Brincar com Soren & Bando] -> festa_soren_gahoole
+ [Falar / Brincar com Astra Centauri & Warpaint] -> festa_bandas
+ [Falar / Brincar com La Push & Romeu e Julieta] -> festa_universos
+ [Conversar com os Futuros Amigos] -> festa_futuros_amigos
+ [Reabrir o Cartão de 12 de Janeiro] -> reabrir_cartao
+ [Caminhar livremente pelo mapa e presentes] -> END

=== reabrir_cartao ===
#screen:envelope_3d
-> festa_livre_hub

=== festa_bruno ===
#speaker:bruno #expr:sorrindo #voice:bruno
E aí, aniversariante! Gostou do moletom de gato e do All Stars vermelho combinando com a festa?
+ [Chegar de fininho e dar susto: "BU!"]
    ~ bruno_scare_count += 1
    { bruno_scare_count == 1:
        #sfx:doom_chord #fx:portrait_jolt #speaker:bruno #expr:susto_pulo #voice:bruno
        <shake>AI! CARAMBA, NATHÁLIA!</shake> Quase derrubei os óculos no mar!
        -> festa_bruno
    - else:
        { bruno_scare_count == 2:
            #sfx:metal_clink #speaker:bruno #expr:desconfiado #voice:bruno
            De novo?! Eu já estava de olho em você, mocinha! A Molly até riu!
            -> festa_bruno
        - else:
            #sfx:menu #speaker:bruno #expr:rindo #voice:bruno
            <shake>Haha, não funciona mais!</shake> Agora eu dou susto de volta: <gold>FELIZ 12 DE JANEIRO!</gold>
            -> festa_bruno
        }
    }
+ [Fazer ataque de cosquinha!]
    #sfx:quorum_chime #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
    <shake>PARA! HAHAHA! ISSO É COVARDIA EM PLENO PÍER!</shake>
    -> festa_bruno
+ [Conversar de coração]
    #speaker:bruno #expr:emocionado #voice:bruno
    <calm>Sério mesmo: ter você por perto deixa qualquer dia mais leve. Que venham muitos 12 de janeiro juntos.</calm>
    -> festa_bruno
+ [Reabrir o Cartão de 12 de Janeiro] -> reabrir_cartao
+ [Caminhar livremente pelo mapa e presentes] -> END
+ [Voltar para a festa] -> festa_livre_hub

=== festa_molly ===
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau?</wave> (Molly cheira uma fita dourada de presente com os olhos amarelos enormes.)
+ [Fazer cafuné no queixo da Molly]
    ~ molly_pets += 1
    #sfx:molly_purr #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrrrrrrr...</wave> (Molly fecha os olhinhos amarelos e amassa pãozinho na caixa de presente!)
    -> festa_molly
+ [Balançar a fita do presente]
    #sfx:menu #speaker:molly #expr:curiosa #voice:molly
    <shake>MRRROW!</shake> Molly dá um bote acrobático digno da dona da festa!
    -> festa_molly
+ [Apresentar Molly ao Soren e ao Rowlet]
    #speaker:soren #expr:juiz #voice:soren
    Ela está... analisando minhas penas com intenções questionáveis. Rowlet, proteja-se!
    -> festa_molly
+ [Voltar para a festa] -> festa_livre_hub

=== festa_soren_gahoole ===
#speaker:soren #expr:feliz #voice:soren
Missão cumprida, Nathália! Quer coçar as penas ou tirar foto com o Rowlet e o Ezylryb?
+ [Coçar embaixo do elmo do Soren]
    #sfx:quorum_chime #speaker:soren #expr:afetuoso #voice:soren
    <wave>Ooh...</wave> não espalha pra Ga'Hoole que um Guardião derrete com carinho!
    -> festa_soren_gahoole
+ [Voltar para a festa] -> festa_livre_hub

=== festa_bandas ===
#speaker:astra #expr:banda #voice:astra
Astra Centauri & Warpaint: "O palco é seu, Nathália! Quer testar o pedal de delay ou tocar o refrão?"
+ [Pisar no pedal de delay infinito]
    #sfx:quorum_chime #speaker:warpaint #expr:banda #voice:warpaint
    <wave>Wooooosh...</wave> O som viaja sobre a maré bioluminescente como um sonho bom!
    -> festa_bandas
+ [Bater a claquete da Lagartixa Filmes]
    #sfx:pipette_click #speaker:astra #expr:banda #voice:astra
    "Cena 12, Tomada 01 — Aniversário da Nathália: APROVADO!"
    -> festa_bandas
+ [Voltar para a festa] -> festa_livre_hub

=== festa_universos ===
#speaker:lapush #expr:turma #voice:lapush
Edward, Bella, Jacob, Romeu & Julieta estão rindo juntos na mesa de doces!
+ [Ligar filtro azul-esverdeado 2008 na turma!]
    #sfx:menu #fx:twilight_tint #speaker:romeu #expr:dramatico #voice:romeu
    "Julieta! Por que ficamos todos azulados?!" Jacob: "Bem-vindo a La Push, cara!"
    -> festa_universos
+ [Pedir um brinde de amizade]
    #fx:clear_tint #speaker:julieta #expr:sonhadora #voice:julieta
    <calm>À vida, aos livros, à ciência e às amizades que iluminam qualquer noite!</calm>
    -> festa_universos
+ [Voltar para a festa] -> festa_livre_hub

=== festa_futuros_amigos ===
#speaker:narrador #expr:none
Você caminha até as lanternas na ponta do píer, onde seus <cyan>futuros amigos</cyan> sorriem.
Futura colega de laboratório: "Mal posso esperar pra dividir bancada e café contigo na Biotech!"
Futuro amigo de show: "A gente ainda vai cantar Astra Centauri e Warpaint juntos até perder a voz!"
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Viu só? Você nunca esteve sozinha — o mundo só estava chegando até você.</calm>
-> festa_livre_hub

=== festa_presente_1 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #1 (Fita Ciano)</gold>: Um frasco eterno de <cyan>Aliivibrio fischeri</cyan> que brilha sempre que você sorri!
-> festa_livre_hub

=== festa_presente_2 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #2 (Fita Dourada)</gold>: Uma réplica miniatura do elmo de <gold>Soren</gold> com um bilhete de Ezylryb!
-> festa_livre_hub

=== festa_presente_3 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #3 (Fita Prata)</gold>: Ingresso vitalício de La Push + Pokébola cheia de confete do Rowlet!
-> festa_livre_hub

=== festa_presente_4 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #4 (Fita Vinho)</gold>: Vinil duplo fictício: <cyan>Garrafa de Klein (78 BPM)</cyan> + <gold>Common Blue</gold>!
-> festa_livre_hub

=== festa_presente_5 ===
~ gifts_opened += 1
#sfx:quorum_chime #speaker:narrador #expr:none
<gold>PRESENTE #5 (Fita Vermelha)</gold>: Um livro de <gold>Romeu e Julieta</gold> com todas as páginas finais reescritas para festa!
-> festa_livre_hub

=== festa_presente_6 ===
~ gifts_opened += 1
#sfx:molly_purr #speaker:narrador #expr:none
<gold>PRESENTE #6 (Laço da Molly)</gold>: Um broche de gatinha preta de olhos amarelos e um abraço gigante do Bruno!
-> festa_livre_hub
