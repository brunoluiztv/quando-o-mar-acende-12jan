VAR tried_fight = 0
VAR bioprocess_calibrated = false
VAR bioprocess_solve = false
VAR twilight_owl_befriended = false
VAR played_stage_show = false
VAR lotr_fellowship_sealed = false
VAR lotr_riddle_solved = false
VAR verona_rewritten = false
VAR soren_following = false
VAR camera_unlocked = false
VAR festa_liberada = false

VAR biotech_approach = ""
VAR gahoole_stance = ""
VAR balcony_style = ""
VAR twilight_stance = ""
VAR music_vibe = ""
VAR lotr_gift_choice = ""
VAR score_bio = 0
VAR score_son = 0
VAR score_caos = 0

VAR seen_genocide_fakeout = false
VAR seen_exile_fakeout = false
VAR seen_twilight_fakeout = false

VAR bruno_scare_count = 0
VAR molly_pets = 0
VAR wave_attempts = 0
VAR sparkle_checks = 0
VAR gifts_opened = 0

VAR talk_soren = 0
VAR talk_ezylryb = 0
VAR talk_bella = 0
VAR talk_edward = 0
VAR talk_jacob = 0
VAR talk_emily = 0
VAR talk_jenny = 0
VAR talk_alvaro = 0
VAR talk_gandalf = 0
VAR talk_aragorn = 0
VAR talk_julieta = 0
VAR talk_bruno = 0
VAR talk_molly = 0

-> prologo_12jan

=== prologo_12jan ===
#zone:zona1 #bgm:praia_12jan #cutscene:cap1_praia_restinga #speaker:narrador #expr:none
12 de Janeiro. A areia está morna do fim de tarde e o vento traz cheiro de sal.
#speaker:nathalia #expr:ironica #voice:nathalia
Ok... vim pra praia descansar e já deixaram uma bancada de laboratório na areia.
#speaker:nathalia #expr:ironica #voice:nathalia
Tem até pegadas de coruja gigante subindo pra restinga. Zero dias de paz!
#speaker:nathalia #expr:emocionada #voice:nathalia
Mas confesso que fiquei curiosa. Vou caminhar por aqui e ver quem armou isso.
#fx:clear_cutscene
-> END

=== zona1_portal_bloqueado ===
#speaker:soren #expr:solene #voice:soren
Espere! Primeiro calibre sua Micropipeta P200 na bancada e fale comigo na trilha!
-> END

=== z1_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — 12 DE JANEIRO</gold>.
O som das ondas lembra que hoje é seu dia — e ninguém vai deixar passar batido.
HP restaurado.
-> END

=== z1_canga_convite ===
#speaker:nathalia #expr:cientista #voice:nathalia
Um envelope lacrado em cima da canga: <gold>"Siga a luz azul até o píer — N • 12/01"</gold>.
#speaker:nathalia #expr:ironica #voice:nathalia
Isso tem muito a cara do Bruno e da Molly aprontando alguma surpresa.
-> END

=== z1_bancada_biotech ===
{ not bioprocess_calibrated:
    #sfx:pipette_click #speaker:nathalia #expr:cientista #voice:nathalia
    Micropipeta P200, Meio Marinho 20 g/L NaCl e autoindutor <cyan>AHL</cyan>.
    { soren_following:
        #speaker:soren #expr:solene #voice:soren
        Como pretende preparar essas colônias na beira da praia, Nathália?
    - else:
        #speaker:nathalia #expr:cientista #voice:nathalia
        Como vou começar essa calibração improvisada de aniversário?
    }
    + [Seguir protocolo à risca: "200 µL cravados, zero improviso!"]
        ~ biotech_approach = "metodica"
        #speaker:nathalia #expr:cientista #voice:nathalia
        Mesmo na areia, pipeta calibrada é sagrada. Bora acertar o ponto exato!
        -> z1_executar_calibracao
    + [Brincar com o azul: "Quero ver esse AHL acender rápido!"]
        ~ biotech_approach = "curiosa"
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Se vai brilhar em 450–490 nm no mar, quero testar isso agora mesmo!
        -> z1_executar_calibracao
- else:
    #speaker:nathalia #expr:cientista #voice:nathalia
    A cultura de <cyan>Aliivibrio fischeri</cyan> já está estável e pronta pra viagem!
    -> END
}

=== z1_executar_calibracao ===
#minigame:biotech_lab
#speaker:nathalia #expr:emocionada #voice:nathalia
Prontinho! Os poços acenderam em azul <cyan>450–490 nm</cyan>. Kit pronto na mochila!
-> END

=== z1_rowlet ===
#sfx:pokemon_flash #speaker:rowlet #expr:fofo #voice:rowlet
Rooow! (O Rowlet ajeita a gravata-borboleta de folha com orgulho.)
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>Para tudo! Olha essa gravatinha de folha! Eu posso levar ele na mochila?</wave>
+ [Ajeitar a gravatinha de folha com cuidado]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Hoo-hoo! (Ele gira a cabecinha 180 graus e pisca feliz pra você.)
    -> END
+ [Perguntar se ele já sabe voar em formação com o Soren]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Rooow! (Ele estufa o peito redondo tentando parecer uma coruja guerreira.)
    -> END

=== z1_pikachu ===
#sfx:pokemon_flash #speaker:pikachu #expr:faisca #voice:pikachu
Pika-pi! (Pikachu solta uma faísca educada de "feliz aniversário" na areia.)
+ [Agradecer fazendo carinho nas bochechas]
    #speaker:nathalia #expr:derretida #voice:nathalia
    <wave>Obrigada, fofinho! Só toma cuidado pra não fritar minha pipeta.</wave>
    -> END
+ [Pedir bateria extra pro espectrofotômetro]
    #speaker:pikachu #expr:faisca #voice:pikachu
    Pika-chu! (Ele dá um joinha elétrico digno de técnico de laboratório.)
    -> END

=== z1_eevee ===
#speaker:eevee #expr:fofo #voice:eevee
Vee-vee! (Eevee dá uma voltinha feliz em torno dos seus chinelos.)
+ [Fazer cafuné atrás das orelhas]
    #speaker:nathalia #expr:derretida #voice:nathalia
    Se eu demorar nessa clareira não saio mais hoje. Que coisa mais macia!
    -> END
+ [Apostar qual evolução combina mais com você]
    #speaker:eevee #expr:fofo #voice:eevee
    Vee! (Eevee aponta com a patinha pro mar azul e depois pras estrelas.)
    -> END

=== z1_soren_intro ===
~ talk_soren += 1
{ talk_soren == 1:
    ~ soren_following = true
    #sfx:quorum_chime #speaker:soren #expr:solene #voice:soren
    Halt, viajante! Minhas garras estão sobre— quer dizer, feliz 12 de janeiro!
    #speaker:nathalia #expr:derretida #voice:nathalia
    <wave>UM SOREN DE VERDADE?! Com o elmo de Ga'Hoole e tudo?! Posso fazer carinho?</wave>
    #speaker:soren #expr:sem_elmo #voice:soren
    S-só um pouquinho no topo da cabeça... Ei! Vim ser sua escolta, não pelúcia!
    #speaker:soren #expr:feliz #voice:soren
    Suba pela trilha norte assim que calibrar o kit na bancada!
    -> END
- else:
    #speaker:soren #expr:feliz #voice:soren
    { bioprocess_calibrated:
        Kit calibrado! Vamos subir para o Penhasco de Ga'Hoole pelo norte!
    - else:
        Falta calibrar a P200 na bancada ali na areia antes de subirmos!
    }
    -> END
}

=== z1_gylfie_intro ===
#speaker:gylfie #expr:estrelas #voice:gylfie
Oi, Nathália! Já mapeei todas as constelações desta noite pro nosso voo!
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>Que pequena mais linda! Olha o tamanho dessas asinhas pintadas!</wave>
+ ["Você e o Rowlet formariam uma dupla imbatível!"]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Ele é bem redondinho, mas aposto que já sabe ler o vento sul!
    -> END
+ ["Qual estrela está guiando a gente hoje?"]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    A que brilha bem em cima de um píer cheio de amigos esperando por você!
    -> END

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts < 3:
    #sfx:menu #speaker:narrador #expr:none
    A água molha seus tornozelos. Tem gente esperando lá em cima na trilha!
    -> END
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        #sfx:doom_chord #speaker:narrador #expr:none
        <shake>EI!</shake> Você tentou fugir nadando no próprio aniversário!
        <gold>FINAL SECRETO #2: EXÍLIO MARÍTIMO</gold>.
        #speaker:soren #expr:solene #voice:soren
        Nem o Pikachu deixa fugir de parabéns hoje, Nathália!
        #sfx:tape_rewind #speaker:narrador #expr:none
        A maré devolve seus chinelos na areia seca.
        -> END
    - else:
        #speaker:soren #expr:feliz #voice:soren
        As ondas seguem dizendo: volta pra festa, mocinha!
        -> END
    }
}

=== zona2_entrada ===
#zone:zona2 #bgm:gahoole_ventos #cutscene:cap2_penhasco_gahoole #speaker:narrador #expr:none
Vocês sobem ao <gold>Penhasco de Ga'Hoole</gold>. O vento do mar sopra forte entre os pinheiros.
#speaker:gylfie #expr:estrelas #voice:gylfie
Olha quem está esperando lá em cima: Ezylryb e o grande Twilight com seu alaúde!
#fx:clear_cutscene
-> END

=== zona2_portal_bloqueado ===
#speaker:ezylryb #expr:sabio #voice:ezylryb
Calma aí! Converse com o velho Lyze e dê um jeito no humor do Twilight primeiro!
-> END

=== z2_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — PENHASCO DE GA'HOOLE</gold>.
As estrelas refletem nas asas das corujas. HP restaurado.
-> END

=== z2_ezylryb ===
~ talk_ezylryb += 1
{ talk_ezylryb == 1:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Achou que ia encontrar um herói de capa limpa? Vida real tem cicatriz e pena torta.
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Lyze de Kiel! É uma honra gigante conhecer você de verdade.
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Então me responda: na hora do voo, o que guia melhor uma coruja ou uma cientista?
    + [Confiar na moela: "Sentir o vento antes de calcular!"]
        ~ gahoole_stance = "instinto"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Ha! <calm>Confie na sua moela</calm> e pare de duvidar do próprio brilho, garota!
        -> END
    + [Unir os dois: "Intuição na moela e dado no caderno!"]
        ~ gahoole_stance = "equilibrio"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Esperta! Sentir o vento e saber medir a corrente — digna do Grande Carvalho!
        -> END
- else:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    O Twilight ali na árvore está resmungando sobre um filme de 2008. Vai lá acalmar o bardo!
    -> END
}

=== z2_gylfie_luneta ===
#speaker:gylfie #expr:estrelas #voice:gylfie
Pela luneta dá pra ver a neblina de La Push logo além do braço de mar!
+ [Olhar pela luneta]
    #speaker:nathalia #expr:cientista #voice:nathalia
    Nossa, a água naquela enseada está completamente escura... precisa de estímulo!
    -> END
+ [Perguntar se tem mais reinos além da neblina]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Tem palcos em Porto Alegre, árvores douradas na Terra-média e um píer inteiro!
    -> END

=== z2_twilight_owl ===
{ not twilight_owl_befriended:
    #sfx:owl_hoot #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Hmph! Todo mundo ouve "Twilight" hoje e pensa em adolescente pálido brilhando!
    + [Defender o bardo: "Você veio anos antes com seu alaúde!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Olha... você realmente chegou muito antes com seus versos e garras de aço!
        -> z2_twilight_duelo
    + [Provocar rindo: "Prometo não usar filtro azulado de 2008 aqui!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Relaxa, ninguém aqui vai sair cintilando no sol do penhasco!
        -> z2_twilight_duelo
- else:
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Quando chegarmos ao píer, quero tirar satisfação com aquele tal de Edward!
    -> END
}

=== z2_twilight_duelo ===
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Pois prove que conhece a verdadeira balada das corujas na arena!
#battle:twilight_owl
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Bravo! Você tem alma de bardo e ouvido fino! A rampa de voo ao norte é toda sua!
-> END

=== z2_rampa_voo ===
#speaker:soren #expr:feliz #voice:soren
Asas abertas, Nathália! Vamos surfar as correntes térmicas até La Push!
Soren abre as asas sobre o mar do penhasco. Vamos voar! #speaker:narrador #expr:none #minigame:owl_flight
-> zona3_entrada

=== zona3_entrada ===
#zone:zona3 #bgm:la_push_lullaby_rain #cutscene:cap3_lapush_bioluminescencia #speaker:narrador #expr:none
Vocês pousam na praia de ardósia de <gold>La Push</gold>. A neblina cobre os pinheiros.
#speaker:nathalia #expr:ironica #voice:nathalia
Sério que colocaram até a placa de Treaty Line na areia?! Eu amo esse caos!
#fx:clear_cutscene
-> END

=== zona3_portal_bloqueado ===
#speaker:soren #expr:solene #voice:soren
A maré ao sul da praia ainda está apagada! Vá lá acender o mar com seu kit primeiro!
-> END

=== z3_treaty_line ===
#speaker:narrador #expr:none
Placa gasta pelo sal: <gold>"TREATY LINE — LA PUSH"</gold>.
Edward e Alice estão parados exatamente um passo atrás da madeira.
-> END

=== z3_edward ===
~ talk_edward += 1
{ talk_edward == 1:
    #speaker:edward #expr:treaty #voice:edward
    Pela regra do tratado, eu e a Alice não cruzamos esta linha na areia.
    #speaker:nathalia #expr:ironica #voice:nathalia
    Mas você veio desejar feliz aniversário mesmo assim?
    #speaker:edward #expr:treaty #voice:edward
    Sim. E o corujão ali em cima me olhou feio o caminho inteiro.
    -> END
- else:
    #speaker:edward #expr:treaty #voice:edward
    A propósito, Bella gostou muito do jeito que você ri dessas cenas.
    -> END
}

=== z3_alice ===
#speaker:alice #expr:visao #voice:alice
Vi sete caixas de presente esperando lá no píer... ops! Bruno pediu segredo absoluto!
#speaker:nathalia #expr:ironica #voice:nathalia
Sete caixas?! Você literalmente acabou de dar spoiler do final da festa!
#speaker:alice #expr:visao #voice:alice
Ah, faz parte do meu charme! E o Jacob assinou um salvo-conduto pra gente ir até lá!
-> END

=== z3_brilho_neblina ===
~ sparkle_checks += 1
{ sparkle_checks < 3:
    #sfx:menu #speaker:narrador #expr:none
    Um reflexo suspeito pisca entre os pinheiros úmidos... parece purpurina de 2008.
    -> END
- else:
    { not seen_twilight_fakeout:
        ~ seen_twilight_fakeout = true
        #sfx:doom_chord #fx:twilight_tint #speaker:narrador #expr:none
        <cyan>FINAL SECRETO #3: SESSÃO DA TARDE ETERNA</cyan>!
        Um filtro azul-esverdeado dramático de 2008 toma conta da tela!
        #speaker:bella #expr:ironica #voice:bella
        Se alguém disser "La Push, baby" mais uma vez, eu entro nesse mar agora.
        #sfx:tape_rewind #fx:clear_tint #speaker:narrador #expr:none
        O filtro de 2008 desliga com um estalo.
        -> END
    - else:
        #speaker:narrador #expr:none
        A neblina já entendeu a piada de 2008.
        -> END
    }
}

=== z3_fogueira ===
#speaker:narrador #expr:none
A fogueira estala aquecendo a praia cinza contra o vento do Pacífico.
-> END

=== z3_jacob ===
~ talk_jacob += 1
{ talk_jacob == 1:
    #speaker:jacob #expr:fogueira #voice:jacob
    Fogueira acesa, Nathália! E relaxa, não vou repetir a fala do Eric Yorkie... muito.
    + [Rir da piada: "Obrigada por poupar meus ouvidos de La Push, baby!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Obrigada pela consideração, Jacob de cabelo comprido de 2008!
        -> END
    + [Perguntar pelo salvo-conduto da festa]
        #speaker:jacob #expr:fogueira #voice:jacob
        Tudo assinado! Até o Edward prometeu se comportar quando chegarmos no píer.
        -> END
- else:
    #speaker:jacob #expr:fogueira #voice:jacob
    Depois passa lá no píer que o Charlie trouxe chocolate quente pra todo mundo.
    -> END
}

=== z3_bella ===
~ talk_bella += 1
{ talk_bella == 1:
    #speaker:bella #expr:ironica #voice:bella
    Você também acha que essa neblina pede uma trilha indie e pipoca?
    + [Abraçar a nostalgia: "Eu reveria todos os filmes rindo e feliz!"]
        ~ twilight_stance = "nostalgic"
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Pode falar o que quiser, mas essa neblina tem um conforto nostálgico ótimo.
        -> END
    + [Zoar com carinho: "Pede filtro verde de 2008 e câmera tremendo!"]
        ~ twilight_stance = "roast"
        #speaker:nathalia #expr:ironica #voice:nathalia
        Eu adoro esse caos adolescente! Só faltou a chuva caindo sem guarda-chuva.
        -> END
- else:
    #speaker:bella #expr:ironica #voice:bella
    Feliz 12 de janeiro, Nathália. Aproveita o resto da viagem sem drama!
    -> END
}

=== z3_charlie ===
#speaker:charlie #expr:pai #voice:charlie
Trouxe casaco pra esse vento, moça? Tenho chocolate quente na garrafa térmica.
+ [Aceitar o chocolate quente]
    #speaker:nathalia #expr:emocionada #voice:nathalia
    O melhor pai de Forks cuidando da gente até em outra costa! Aceito um gole sim.
    #speaker:charlie #expr:pai #voice:charlie
    Fica à vontade. Só não conta pro Jacob que eu deixei a turma ficar até tarde.
    -> END
+ [Pedir o segredo do café de delegacia dele]
    #speaker:charlie #expr:pai #voice:charlie
    Café forte, zero frescura e paciência pra adolescente dramático. Funciona sempre!
    -> END

=== z3_lagartixa ===
{ not camera_unlocked:
    ~ camera_unlocked = true
    #sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
    CORTA! Eu sou a diretora da <gold>Lagartixa Filmes</gold>! Que enquadramento!
    #speaker:nathalia #expr:derretida #voice:nathalia
    Uma lagartixa de boina e claquete?! Posso tirar uma foto dessa cena?
    #speaker:lagartixa #expr:diretora #voice:lagartixa
    Toma a câmera no seu HUD (<gold>📷</gold>)! Vamos registrar La Push agora!
    + [Bater foto com filtro dramático de 2008]
        #minigame:gecko_photo
        -> END
    + [Bater foto natural da fogueira e das corujas]
        #minigame:gecko_photo
        -> END
- else:
    #speaker:lagartixa #expr:diretora #voice:lagartixa
    Use o ícone <gold>📷</gold> no topo em qualquer capítulo pra completar seu Álbum!
    -> END
}

=== z3_garrafa_klein ===
#sfx:quorum_chime #speaker:nathalia #expr:cientista #voice:nathalia
Uma <cyan>Garrafa de Klein</cyan> de vidro marinho... dentro e fora sem fronteira.
#speaker:soren #expr:sem_elmo #voice:soren
Parece que tem uma banda de Porto Alegre tocando isso logo ali adiante!
-> END

=== z3_mare_apagada ===
{ not bioprocess_solve:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Olha essa enseada no breu. As bactérias estão todas espalhadas no escuro.
    #speaker:nathalia #expr:cientista #voice:nathalia
    Hora da Micropipeta P200 e do autoindutor AHL entrarem em ação!
    #battle:quorum_tide
    #sfx:quorum_chime #speaker:nathalia #expr:emocionada #voice:nathalia
    Aaaaah! Olha a bioluminescência subindo na crista de todas as ondas!
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    <calm>Viu só? Uma célula no escuro não tem defeito nenhum. Só precisava de companhia.</calm>
    -> END
- else:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    O mar está aceso! Siga pela trilha norte pra ouvir o som da Cidade Baixa.
    -> END
}

=== zona4_entrada ===
#zone:zona4 #bgm:astra_garrafa_klein #cutscene:cap4_palco_bandas #speaker:narrador #expr:none
Um beco boêmio da <gold>Cidade Baixa</gold> abre para o palco sob um vitral rosa e ciano!
#speaker:nathalia #expr:emocionada #voice:nathalia
NÃO ACREDITO! Astra Centauri e Warpaint dividindo o mesmo palco?!
#fx:clear_cutscene
-> END

=== zona4_portal_bloqueado ===
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Ei! Sobe lá no console do palco pra tocar uma música com a gente primeiro!
-> END

=== z4_vitral_klein ===
#speaker:narrador #expr:none
O vitral triangular rosa e ciano projeta uma <cyan>Garrafa de Klein</cyan> luminosa no ar.
-> END

=== z4_bar_gloria ===
#speaker:narrador #expr:none
Cartaz colado no tijolo: <gold>"Bar Glória — Garrafa de Klein (78 BPM, Dm)"</gold>.
-> END

=== z4_alvaro ===
~ talk_alvaro += 1
{ talk_alvaro == 1:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    E aí, Nathália! Trouxemos <cyan>Garrafa de Klein</cyan> e <cyan>Pelas Minhas Mãos</cyan> direto de POA!
    + ["Vocês montaram esse vitral na Cidade Baixa só pro 12/01?!"]
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Uma banda de outro mundo merece palco à altura no seu 12 de janeiro!
        -> END
    + ["Como uma Garrafa de Klein virou música em Ré Menor?"]
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Quando o som dá a volta inteira sem borda, ele sempre volta pra quem sente!
        -> END
- else:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    O console ali no centro do palco já está ligado. Escolhe o som quando quiser!
    -> END
}

=== z4_isabela ===
#speaker:isabela_astra #expr:poa #voice:isabela_astra
O que foi não volta, mas hoje a gente faz essa noite inteira brilhar pelas nossas mãos!
#speaker:nathalia #expr:emocionada #voice:nathalia
Esse vitral rosa e ciano atrás de vocês parece saído direto do clipe.
#speaker:isabela_astra #expr:poa #voice:isabela_astra
E a Garrafa de Klein flutuando combina perfeitamente com a sua maré lá fora!
-> END

=== z4_emily ===
~ talk_emily += 1
{ talk_emily == 1:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    Pluguei minha Fender Jaguar 1966 Olympic White no delay só pra esse show de 12/01.
    #speaker:nathalia #expr:emocionada #voice:nathalia
    A Jaguar branca clássica! Eu consigo ouvir esse timbre etéreo daqui.
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    <wave>Luz baixa, reverb longo e zero pressa — do jeito que uma noite boa pede.</wave>
    -> END
- else:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    Quando subir no console, testa segurar as notas longas no ritmo do delay!
    -> END
}

=== z4_jennylee ===
~ talk_jenny += 1
{ talk_jenny == 1:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    <wave>Precision Bass e Rickenbacker 4001 afiadíssimos pra Undertow e Common Blue!</wave>
    + ["Essa linha de baixo gruda na cabeça por três dias!"]
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Essa é a ideia! Sobe lá no palco e segura o groove com a gente!
        -> END
    + ["Qual é o segredo desse timbre hipnótico ao vivo?"]
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Deixar cada nota respirar no espaço entre o bumbo e a guitarra!
        -> END
- else:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    O baixo já está no ponto. Só falta você assumir as quatro pistas no console!
    -> END
}

=== z4_theresa ===
#speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
Mustang 66 Dakota Red ligada! Escolhe lá no palco qual faixa você quer tocar primeiro.
#speaker:nathalia #expr:emocionada #voice:nathalia
A Dakota Red combinando com as luzes do beco! Esse line-up tá absurdo!
-> END

=== z4_stella ===
#speaker:warpaint_stella #expr:stella #voice:warpaint_stella
Pratos Istanbul e caixa Acrolite prontos! Quando quiser, é só contar o tempo!
#speaker:nathalia #expr:ironica #voice:nathalia
Prometo tentar não perder o compasso na frente da Stella Mozgawa!
-> END

=== z4_lagartixa_palco ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Luz rosa, luz ciano e guitarras! Se quiser foto do palco, clica no <gold>📷</gold>!
-> END

=== z4_palco_guitar_hero ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Palco liberado, Nathália! Qual som você vai puxar no Guitar Hero agora?
+ [Astra Centauri — "Garrafa de Klein" (78 BPM)]
    ~ music_vibe = "astra"
    #minigame:guitar_astra
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    Lindo demais! O portão norte pra Terra-média já está iluminado!
    -> END
+ [Warpaint — "Undertow / Common Blue" (92 BPM)]
    ~ music_vibe = "warpaint"
    #minigame:guitar_warpaint
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    Que groove absurdo! Bora seguir viagem rumo às árvores douradas da Terra-média!
    -> END
+ [Voltar a conversar com as bandas]
    -> END

=== zona_lotr_entrada ===
#zone:zona_lotr #bgm:lotr_valfenda_caminhos #cutscene:cap_lotr_terra_media #speaker:narrador #expr:none
Um arco élfico entre árvores Mallorn douradas abre a <gold>Estrada de Valfenda & Condado</gold>!
#speaker:nathalia #expr:emocionada #voice:nathalia
Peraí... isso é a Terra-média?! Olha essa luz dourada nas folhas e o cheiro de fogueira!
#speaker:soren #expr:feliz #voice:soren
Até as estrelas aqui têm nome élfico, Nathália! Tem um mago alto nos esperando ali!
#fx:clear_cutscene
-> END

=== zona_lotr_portal_bloqueado ===
#speaker:gandalf #expr:sabio #voice:gandalf
Ainda não, viajante! Reúna a Sociedade e acenda os fogos de dragão comigo antes de seguir!
-> END

=== z_lotr_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — ESTRADA DE VALFENDA</gold>.
O som da flauta pastoral e da harpa renova seu fôlego. HP restaurado.
-> END

=== z_lotr_gandalf ===
~ talk_gandalf += 1
{ not lotr_fellowship_sealed:
    #sfx:staff_chime #speaker:gandalf #expr:sabio #voice:gandalf
    <calm>Um mago nunca se atrasa, Nathália Bolseiro-de-coração. Nem se adianta.</calm>
    #speaker:gandalf #expr:sabio #voice:gandalf
    Ele chega exatamente quando pretende chegar — especialmente num 12 de janeiro!
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Gandalf?! Você veio mesmo com o cajado, o chapéu cinzento e tudo?!
    #speaker:gandalf #expr:sabio #voice:gandalf
    Tudo o que temos de decidir é o que fazer com o tempo que nos é dado.
    #speaker:gandalf #expr:fogos #voice:gandalf
    Então me diga: o que merece mais destaque antes de eu soltar os fogos de dragão?
    + [Fogos de dragão iluminando a festa inteira!]
        ~ lotr_gift_choice = "fogos"
        -> z_lotr_gandalf_batalha
    + [Uma caminhada calma com bons amigos e comida boa!]
        ~ lotr_gift_choice = "caminhada"
        -> z_lotr_gandalf_batalha
    + [Misturar magia antiga com ciência de bancada!]
        ~ lotr_gift_choice = "sabedoria"
        -> z_lotr_gandalf_batalha
- else:
    #sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
    O portão norte para Verona já brilha com meus fogos! Nos vemos no Píer, amiga!
    -> END
}

=== z_lotr_gandalf_batalha ===
#speaker:gandalf #expr:fogos #voice:gandalf
Excelente escolha! Mostre à Sociedade a alegria do seu 12/01 no círculo de fogos!
#battle:lotr_council
~ lotr_fellowship_sealed = true
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
<gold>BOOM!</gold> Dragões dourados e borboletas de luz cruzam o céu de Valfenda!
#speaker:nathalia #expr:emocionada #voice:nathalia
Isso foi muito melhor que os fogos dos 111 anos do Bilbo!
-> END

=== z_lotr_frodo ===
#speaker:frodo #expr:bolseiro #voice:frodo
Feliz 12 de janeiro, Nathália! Prometo que hoje ninguém desaparece no meio do discurso!
+ [Perguntar sobre a festa de 111 anos do Bilbo]
    #speaker:frodo #expr:bolseiro #voice:frodo
    Tio Bilbo adoraria ver fogos assim — e principalmente uma mesa farta de amigos!
    -> END
+ [Elogiar o colete do Condado e a coragem dele]
    #speaker:frodo #expr:bolseiro #voice:frodo
    Com amigos como Sam, você e o Soren por perto, até o caminho mais longo fica leve!
    -> END

=== z_lotr_sam ===
#speaker:sam #expr:leal #voice:sam
Se vai viajar até Verona e ao píer, precisa de combustível de verdade, senhorita!
+ [Pedir pão de Lembas]
    #speaker:sam #expr:leal #voice:sam
    Uma mordidinha já enche um hobbit crescido — mas guardei bolo de verdade pro píer!
    -> END
+ [Pedir ensopado de BA-TA-TAS!]
    #speaker:sam #expr:leal #voice:sam
    <shake>BA-TA-TAS!</shake> Cozidas, amassadas, num bom ensopado! A senhorita tem bom gosto!
    -> END

=== z_lotr_aragorn ===
~ talk_aragorn += 1
#speaker:aragorn #expr:passolargo #voice:aragorn
Colhi <gold>Athelas</gold> — Folha-de-Rei — perto do riacho prateado para revigorar a comitiva.
#speaker:nathalia #expr:cientista #voice:nathalia
Espera... essa erva tem efeito antimicrobiano e aromático só com água quente?!
+ [Comparar Athelas com extração de metabólitos em Biotech]
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Você entende rápido! Nas mãos certas, até uma erva simples salva um dia inteiro.
    -> END
+ [Agradecer o cuidado do Passolargo com o grupo]
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Você tem o mesmo espírito de quem protege os amigos sem pedir aplauso. Feliz dia!
    -> END

=== z_lotr_legolas_gimli ===
#speaker:gimli #expr:anao #voice:gimli
Esse elfo orelhudo já contou dezessete faíscas de fogos, mas eu acertei dezoito petiscos!
#speaker:legolas #expr:elfo #voice:legolas
Isso ainda conta como apenas um bolo de aniversário, Mestre Anão.
+ [Propor um empate oficial em honra ao 12/01]
    #speaker:gimli #expr:anao #voice:gimli
    Haha! Um brinde junto com um elfo? É... por você, Nathália, eu aceito!
    #speaker:legolas #expr:elfo #voice:legolas
    E que seja o início de uma amizade tão firme quanto a da Sociedade!
    -> END
+ [Perguntar quem corta o bolo melhor: arco ou machado]
    #speaker:gimli #expr:anao #voice:gimli
    Machado dá fatias generosas! Mas o Bruno garantiu que a espátula dá conta lá no píer!
    -> END

=== z_lotr_legolas ===
-> z_lotr_legolas_gimli

=== z_lotr_gimli ===
-> z_lotr_legolas_gimli

=== z_lotr_enigma_durin ===
{ not lotr_riddle_solved:
    #speaker:narrador #expr:none
    Uma pedra antiga traz gravado o enigma das Portas de Durin:
    <cyan>"Fale, amigo, e entre."</cyan>
    + [Dizer "Mellon" (Amigo em élfico)]
        ~ lotr_riddle_solved = true
        #sfx:staff_chime #speaker:gandalf #expr:sabio #voice:gandalf
        <gold>Mellon!</gold> A pedra brilha em prata e abençoa seu passo até o píer!
        -> END
    + [Chutar "Aliivibrio fischeri!"]
        #sfx:menu #speaker:narrador #expr:none
        A pedra pisca confusa em azul, mas continua fechada. Talvez algo mais élfico?
        -> END
    + [Chutar "Batata frita com cheddar!"]
        #speaker:sam #expr:leal #voice:sam
        Boa tentativa, senhorita! Mas eu acho que a palavra certa quer dizer "amigo"!
        -> END
- else:
    #speaker:narrador #expr:none
    A inscrição <cyan>"Mellon"</cyan> reluz suavemente em prata sob as folhas douradas.
    -> END
}

=== z_lotr_mesa_lembas ===
#speaker:narrador #expr:none
Pães de <gold>Lembas</gold> embrulhados em folhas de Mallorn e tortinhas de maçã do Condado.
#speaker:nathalia #expr:emocionada #voice:nathalia
Um piquenique entre o Condado e Valfenda. Ninguém passa fome nessa viagem!
-> END

=== z_lotr_fogos ===
#sfx:firework_pop #speaker:narrador #expr:none
Caixotes de fogos do Gandalf com selos <gold>"G"</gold> soltam centelhas seguras e douradas!
-> END

=== z_lotr_lagartixa ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Luz dourada de Mallorn e chapéu de mago! Enquadramento digno de trilogia estendida!
#minigame:gecko_photo
-> END

=== zona5_entrada ===
#zone:zona5 #bgm:verona_belle_epoque #cutscene:cap5_verona_sacada #speaker:narrador #expr:none
Lampiões âmbar iluminam um pátio renascentista de <gold>Verona</gold> em estilo Belle Époque.
#speaker:julieta #expr:afiada #voice:julieta
<shake>Não jures pela lua, a lua inconstante!</shake> E hoje é festa da Nathália, sem drama!
#fx:clear_cutscene
-> END

=== zona5_portal_bloqueado ===
#speaker:julieta #expr:afiada #voice:julieta
Aproxime-se do centro da sacada pra ajudar a reescrever esse Ato V antes de ir pro píer!
-> END

=== z5_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>SAVE POINT — PÁTIO DE VERONA</gold>.
O som do alaúde ecoa nas pedras antigas. HP restaurado.
-> END

=== z5_julieta ===
~ talk_julieta += 1
{ talk_julieta == 1:
    #speaker:julieta #expr:afiada #voice:julieta
    Se o Romeu insistir em falar de tragédia no seu aniversário, eu corto o texto na hora!
    + ["Finalmente uma Julieta com senso prático!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Zero paciência pra juramento pela lua! Já somos melhores amigas.
        -> END
    + ["Trouxe confete dourado pra substituir o Ato V!"]
        #speaker:julieta #expr:afiada #voice:julieta
        Perfeito! Hoje a única coisa que cai nessa sacada é risada. Vem pro centro!
        -> END
- else:
    #speaker:julieta #expr:afiada #voice:julieta
    O pessoal do píer já está esperando. Vamos fechar essa cena com chave de ouro!
    -> END
}

=== z5_romeu ===
#speaker:romeu #expr:teatral #voice:romeu
Mas ó! Como alcançarei tamanha sacada sem asas de amor?!
+ [Apontar a escada de 3 degraus ao lado]
    #speaker:nathalia #expr:ironica #voice:nathalia
    Romeu... tem uma escada de três degraus literalmente do seu lado.
    #speaker:romeu #expr:teatral #voice:romeu
    Oh... verdade. É que o figurino de veludo azul dificulta olhar pro lado!
    -> END
+ [Sugerir pedir carona pro Soren]
    #speaker:soren #expr:solene #voice:soren
    Nem olhe pra mim! Tenho garras de guerra, não sou táxi renascentista!
    -> END

=== z5_mercuccio ===
#speaker:mercuccio #expr:sagaz #voice:mercuccio
Rainha Mab trouxe confete em vez de duelo! Vem reescrever o roteiro lá no centro!
+ ["Adorei esse chapéu emplumado, Mercúcio!"]
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    Obrigado! Com você na plateia eu troco qualquer espada por um solo de risada!
    -> END
+ ["Promete que não tem drama no Ato V hoje?"]
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    Palavra de bufão! Só festa, música alta e bolo no píer!
    -> END

=== z5_escada ===
#speaker:nathalia #expr:ironica #voice:nathalia
Uma escada de madeira perfeitamente estável de três degraus. Tragédia evitada por logística.
-> END

=== z5_encontro_sacada ===
{ not verona_rewritten:
    #speaker:julieta #expr:afiada #voice:julieta
    Vamos decidir agora como essa cena termina na frente da plateia!
    + [Sugerir reescrever o último ato sem tragédia (Poético)]
        ~ balcony_style = "poetic"
        -> z5_iniciar_batalha
    + [Apontar a escada de 3 degraus logo ao lado (Pragmático)]
        ~ balcony_style = "pragmatic"
        -> z5_iniciar_batalha
    + [Aplaudir de pé e jogar confete dourado (Caótico)]
        ~ balcony_style = "chaotic"
        -> z5_iniciar_batalha
- else:
    #speaker:julieta #expr:afiada #voice:julieta
    <calm>Agora sim! O portão norte leva direto para o Píer de 12 de Janeiro!</calm>
    -> END
}

=== z5_iniciar_batalha ===
#battle:verona_tragedy
#speaker:mercuccio #expr:sagaz #voice:mercuccio
Final feliz aprovado! Todo o elenco está te esperando no Píer Estrelado!
-> END

=== zona6_entrada ===
#zone:zona6 #bgm:pier_jam_pelas_maos #cutscene:cap6_pier_12jan #speaker:narrador #expr:none
Lanternas douradas iluminam o <gold>Grande Píer</gold> sobre o mar azul bioluminescente!
#speaker:bruno #expr:emocionado #voice:bruno
Nathália! Você chegou! Estava todo mundo segurando o fôlego esperando você!
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau~!</wave>
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>MOLLY!! Olha esses olhos amarelos enormes e o moletom de gato combinando!</wave>
#fx:clear_cutscene
-> END

=== z6_bruno ===
~ talk_bruno += 1
{ not festa_liberada:
    #speaker:bruno #expr:sorrindo #voice:bruno
    Você contou que não fazia festa desde criança... então juntamos todo mundo aqui!
    #speaker:bruno #expr:emocionado #voice:bruno
    Aproxime-se da <gold>Mesa do Bolo</gold> no centro do píer quando estiver pronta!
    -> END
- else:
    #speaker:bruno #expr:sorrindo #voice:bruno
    E aí, gostou do moletom de gato e do All Stars vermelho combinando com a noite?
    + [Chegar de fininho e dar susto: "BU!"]
        ~ bruno_scare_count += 1
        { bruno_scare_count == 1:
            #sfx:doom_chord #fx:portrait_jolt #speaker:bruno #expr:susto_pulo #voice:bruno
            <shake>AI! CARAMBA, NATHÁLIA!</shake> Quase derrubei os óculos no mar!
            -> END
        - else:
            { bruno_scare_count == 2:
                #sfx:metal_clink #speaker:bruno #expr:desconfiado #voice:bruno
                De novo?! Já estava de olho em você! Até a Molly riu!
                -> END
            - else:
                #sfx:menu #speaker:bruno #expr:rindo #voice:bruno
                <shake>Haha, não cola mais!</shake> <gold>FELIZ 12 DE JANEIRO!</gold>
                -> END
            }
        }
    + [Fazer ataque de cosquinha!]
        #sfx:quorum_chime #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
        <shake>PARA! HAHAHA! ISSO É COVARDIA EM PLENO PÍER!</shake>
        -> END
    + [Perguntar sobre as madrugadas programando com a Molly]
        #speaker:bruno #expr:rindo #voice:bruno
        A Molly pisava no teclado, mas cada pixel dessa ilha foi feito pensando em te fazer rir!
        -> END
    + [Conversar de coração]
        #speaker:bruno #expr:emocionado #voice:bruno
        <calm>Sério: ter você por perto deixa qualquer dia mais leve. Feliz 12 de janeiro!</calm>
        -> END
    + [Reabrir o Cartão de 12 de Janeiro]
        #screen:envelope_3d
        -> END
}

=== z6_molly ===
~ talk_molly += 1
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau?</wave> (Molly cheira uma fita dourada com os olhos amarelos enormes.)
+ [Fazer cafuné no queixo da Molly]
    ~ molly_pets += 1
    #sfx:molly_purr #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrrrrrrr...</wave> (Molly fecha os olhinhos e amassa pãozinho!)
    -> END
+ [Balançar a fita do presente]
    #sfx:menu #speaker:molly #expr:curiosa #voice:molly
    <shake>MRRROW!</shake> Molly dá um bote acrobático de dona da festa!
    -> END
+ [Apresentar Molly ao Soren e ao Rowlet]
    #speaker:soren #expr:solene #voice:soren
    Ela está... avaliando minhas penas com olhar felino. Rowlet, proteja-se!
    -> END

=== z6_bolo_chefe ===
{ not festa_liberada:
    ~ score_bio = 0
    ~ score_son = 0
    ~ score_caos = 0
    { tried_fight == 0:
        ~ score_bio += 1
    }
    { bioprocess_solve:
        ~ score_bio += 4
    }
    { biotech_approach == "metodica":
        ~ score_bio += 1
    }
    { gahoole_stance == "equilibrio":
        ~ score_bio += 1
    }
    { balcony_style == "pragmatic":
        ~ score_bio += 3
    }
    { music_vibe == "astra":
        ~ score_bio += 1
    }
    { lotr_riddle_solved:
        ~ score_bio += 1
    }
    { lotr_gift_choice == "sabedoria":
        ~ score_bio += 2
    }
    { balcony_style == "poetic":
        ~ score_son += 4
    }
    { twilight_stance == "nostalgic":
        ~ score_son += 2
    }
    { music_vibe == "warpaint":
        ~ score_son += 2
    }
    { gahoole_stance == "instinto":
        ~ score_son += 1
    }
    { lotr_gift_choice == "caminhada":
        ~ score_son += 2
    }
    { seen_twilight_fakeout and twilight_stance == "nostalgic":
        ~ score_son += 1
    }
    { tried_fight >= 1:
        ~ score_caos += 2
    }
    { balcony_style == "chaotic":
        ~ score_caos += 3
    }
    { twilight_stance == "roast":
        ~ score_caos += 1
    }
    { biotech_approach == "curiosa":
        ~ score_caos += 1
    }
    { lotr_gift_choice == "fogos":
        ~ score_caos += 2
    }
    { seen_exile_fakeout:
        ~ score_caos += 2
    }
    #speaker:soren #expr:sem_elmo #voice:soren
    { score_bio >= score_son and score_bio >= score_caos:
        Título da Noite: <gold>Guardiã da Costa & Mente Bioluminescente</gold>!
    - else:
        { score_son >= score_caos:
            Título da Noite: <gold>Sonhadora da Belle Époque & Valfenda</gold>!
        - else:
            Título da Noite: <gold>Aniversariante do Caos Carismático</gold>!
        }
    }
    #speaker:molly #expr:curiosa #voice:molly
    Miau! (Antes de soprar as velas, Molly exige um duelo fofo pela guarda dos presentes!)
    #battle:molly_gifts
    #sfx:candle_blow #bgm:mare_respiro #speaker:narrador #expr:none
    As velas se apagam e os confetes descansam na madeira. Fica só o som calmo do mar.
    #speaker:soren #expr:sem_elmo #voice:soren
    <calm>Já que o tempo escorre pelas mãos, celebrar quem você é faz a noite inteira valer.</calm>
    #speaker:bruno #expr:emocionado #voice:bruno
    <calm>Feliz 12 de janeiro, Nathália. Eu e a Molly guardamos este cartão para você.</calm>
    #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrr... miau.</wave>
    ~ festa_liberada = true
    #screen:envelope_3d
    -> END
- else:
    #speaker:bruno #expr:sorrindo #voice:bruno
    A <gold>Festa Livre</gold> está rolando! Abra os 7 presentes e toque no Palco Encore!
    -> END
}

=== z6_crossover_twilight ===
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Olha só, rapaz: "Twilight" é nome de coruja bardo em Ga'Hoole muito antes de 2008!
#speaker:edward #expr:treaty #voice:edward
Justo. Mas devo dizer que o seu solo de alaúde combina bem com a neblina.
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Hmm... aceito o elogio. Feliz 12 de janeiro, Nathália!
-> END

=== z6_crossover_mentores ===
#speaker:charlie #expr:pai #voice:charlie
Um pássaro com cicatriz de batalha e café preto na térmica. Você me entende, coruja.
#speaker:ezylryb #expr:sabio #voice:ezylryb
Humano de bigode respeitável. Nossa menina aqui deu um show hoje, não deu?
#speaker:nathalia #expr:emocionada #voice:nathalia
Vocês dois juntos dividindo café é a melhor cena dessa noite.
-> END

=== z6_crossover_lotr ===
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
Fogos de dragão refletindo num mar vivo de azul! Até em Valinor aplaudiriam!
#speaker:ezylryb #expr:sabio #voice:ezylryb
Mago de chapéu pontudo e coruja de elmo. Se a gente abrir escola, ninguém segura!
#speaker:soren #expr:feliz #voice:soren
E com uma cientista na equipe, temos luz própria pro ano inteiro!
-> END

=== z6_frodo_sam_bichinhos ===
#speaker:sam #expr:leal #voice:sam
Olha esse pássaro redondo de gravata verde! Ele gosta de batata cozida também?
#speaker:frodo #expr:bolseiro #voice:frodo
E a gata preta já tomou conta das caixas! Parece dona do Condado inteiro!
#speaker:aragorn #expr:passolargo #voice:aragorn
Nunca vi uma comitiva tão bem guardada como a sua, Nathália!
-> END

=== z6_bella_jacob ===
#speaker:jacob #expr:fogueira #voice:jacob
Viu só? A maré acesa da Nathália ganhou fácil de qualquer filtro azulado de filme!
#speaker:bella #expr:ironica #voice:bella
Disso ninguém duvida. Aproveita muito seus presentes, Nathália!
-> END

=== z6_verona_alice ===
#speaker:alice #expr:visao #voice:alice
Mostrei o salvo-conduto pro píer inteiro! E esse vestido da Julieta é um escândalo!
#speaker:julieta #expr:afiada #voice:julieta
<calm>À ciência, à boa música e às amizades que iluminam qualquer noite!</calm>
#speaker:mercuccio #expr:sagaz #voice:mercuccio
Sem tragédia! Só bolo, música alta e risada!
-> END

=== z6_bichinhos ===
#speaker:rowlet #expr:fofo #voice:rowlet
Roow! (Rowlet, Pikachu e Eevee estão dividindo pedacinhos de fruta na ponta do píer.)
#speaker:pikachu #expr:faisca #voice:pikachu
Pika-chuuu!
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>Meu time oficial de aniversário!</wave>
-> END

=== z6_palco_encore ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Palco Encore aberto! Qual música você quer mandar no Guitar Hero agora?
+ [Jam 12/01 — "Pelas Minhas Mãos × Píer Estrelado" (104 BPM)]
    #minigame:guitar_pier
    -> END
+ [Astra Centauri — "Garrafa de Klein" (78 BPM)]
    #minigame:guitar_astra
    -> END
+ [Warpaint — "Undertow / Common Blue" (92 BPM)]
    #minigame:guitar_warpaint
    -> END
+ [Só curtir o show]
    -> END

=== z6_bandas_pier ===
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Cidade Baixa e Los Angeles tocando sobre o mar aceso! Olha essa vista do píer!
#speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
<wave>Toca a faixa Encore no console do palco sempre que quiser repetir o show!</wave>
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
A gente fica tocando até o último presente ser aberto!
-> END

=== z6_futuros_amigos ===
#speaker:futuro_amigo #expr:sorrindo #voice:futuro_amigo
Mal podemos esperar pra dividir bancada, café e muitos shows com você na Biotech!
#speaker:nathalia #expr:emocionada #voice:nathalia
Sério?! Gente de laboratório que também gosta de som indie e corujas?!
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Viu só? Você nunca esteve sozinha — o mundo só estava chegando até você.</calm>
-> END

=== z6_lagartixa ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Última tomada da noite! Clica no <gold>📷</gold> pra fechar o Álbum da Costa!
-> END

=== festa_presente_1 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_1 #speaker:narrador #expr:none
<gold>PRESENTE #1 (Fita Ciano)</gold>: Um frasco eterno de <cyan>Aliivibrio fischeri</cyan> que brilha quando você sorri!
-> END

=== festa_presente_2 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_2 #speaker:narrador #expr:none
<gold>PRESENTE #2 (Fita Dourada)</gold>: Réplica do elmo de <gold>Soren</gold> com um bilhete rabiscado do Ezylryb!
-> END

=== festa_presente_3 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_3 #speaker:narrador #expr:none
<gold>PRESENTE #3 (Fita Prata)</gold>: Salvo-conduto vitalício de La Push + gravatinha de folha do Rowlet!
-> END

=== festa_presente_4 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_4 #speaker:narrador #expr:none
<gold>PRESENTE #4 (Fita Vinho)</gold>: Vinil duplo: <cyan>Garrafa de Klein</cyan> + <gold>Undertow / Common Blue</gold>!
-> END

=== festa_presente_5 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_5 #speaker:narrador #expr:none
<gold>PRESENTE #5 (Fita Vermelha)</gold>: Um exemplar de <gold>Romeu e Julieta</gold> com final feliz reescrito à mão!
-> END

=== festa_presente_6 ===
~ gifts_opened += 1
#sfx:molly_purr #keepsake:gift_6 #speaker:narrador #expr:none
<gold>PRESENTE #6 (Laço da Molly)</gold>: Broche da Molly de olhos amarelos + um abraço gigante do Bruno!
-> END

=== festa_presente_7 ===
~ gifts_opened += 1
#sfx:firework_pop #keepsake:gift_7 #speaker:narrador #expr:none
<gold>PRESENTE #7 (Fita Esmeralda de Valfenda)</gold>: Chave de Mithril + luz de Eärendil e fogos de dragão!
-> END
