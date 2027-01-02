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
VAR bruno_tickle_count = 0
VAR molly_pets = 0
VAR soren_pets = 0
VAR wolf_play_count = 0
VAR gandalf_extra_fireworks = 0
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

VAR jacob_wolf_petted = false
VAR qeva_met = false
VAR caetano_met = false
VAR easter_eggs_found = 0
VAR last_stage_mode = ""

VAR inspect_canga_count = 0
VAR inspect_gloria_count = 0
VAR inspect_lembas_count = 0
VAR talk_mercuccio = 0
VAR pending_stage_song = ""

VAR carta_misteriosa_lida = false
VAR ing_agua_mare = false
VAR ing_brilho_concha = false
VAR ing_brisa_folha = false

VAR ganhou_palheta_bandas = false
VAR inspect_vitral_count = 0
VAR inspect_escada_count = 0

-> prologo_12jan

=== prologo_12jan ===
#zone:zona1 #bgm:praia_12jan #cutscene:cap1_praia_restinga #speaker:narrador #expr:none
12 de Janeiro. Férias na praia: zero relatório, areia morna e brisa de fim de tarde.
Sobre a sua canga há um envelope lacrado em cera azul — e, ao lado, uma mesa improvisada e pegadas de coruja subindo para a restinga.
+ [Ler a carta primeiro. Protocolo antes de tudo.]
    ~ score_bio += 1
    #speaker:nathalia #expr:cientista #voice:nathalia
    Um passo de cada vez: primeiro a carta, depois a bancada na areia.
    #fx:clear_cutscene
    -> END
+ [Zero dias de sossego nas férias... mas agora quero ver até onde isso vai.]
    ~ score_caos += 1
    #speaker:nathalia #expr:ironica #voice:nathalia
    Férias calmas aparentemente foram canceladas. Bora ver quem armou isso!
    #fx:clear_cutscene
    -> END
+ [Respirar o cheiro do mar por um segundo e seguir o mistério.]
    ~ score_son += 1
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Com essa brisa boa, dá até vontade de descobrir o que tem lá em cima.
    #fx:clear_cutscene
    -> END

=== zona1_portal_bloqueado ===
#speaker:soren #expr:solene #voice:soren
Espere! Fale com os 3 Pokémon a nordeste na restinga e acenda o Frasco na Mesa de Praia!
-> END

=== z1_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>Ponto de Memória — Praia de 12 de Janeiro</gold>.
O som das ondas lembra que hoje é seu dia — e tem uma turma boa esperando lá na frente.
HP restaurado.
-> END

=== z1_canga_convite ===
~ inspect_canga_count += 1
~ carta_misteriosa_lida = true
{ inspect_canga_count == 1:
    #speaker:narrador #expr:none
    Envelope sem remetente, selo de cera azul: <gold>"Maré das Histórias Favoritas — 12/01"</gold>.
    <cyan>"A maré de aniversário misturou na mesma costa os livros, mundos e bandas que você ama."</cyan>
    <gold>"Etapa 1: colete 3 amostras na restinga (Água da Maré, Concha Azul e Brisa de Folha) e acenda o frasco na Mesa de Praia."</gold>
    -> END
- else:
    { inspect_canga_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:narrador #expr:none
    No verso da carta há três rabiscos caprichados apontando para a restinga: um Eevee, um Pikachu e um Rowlet.
    -> END
}

=== z1_bancada_biotech ===
{ not bioprocess_calibrated:
    #sfx:pipette_click #speaker:narrador #expr:none
    Uma <cyan>Mesa de Praia</cyan> de madeira rústica na areia. Zero fluxo laminar, cem por cento charme.
    { not ing_agua_mare or not ing_brilho_concha or not ing_brisa_folha:
        { not carta_misteriosa_lida:
            Um frasco vazio espera sobre a madeira. Leia a <gold>carta na canga</gold> ao sul ou fale com os 3 Pokémon a nordeste na restinga.
        - else:
            Ainda faltam amostras. Rowlet, Pikachu e Eevee estão a nordeste na restinga com o que a carta pediu.
        }
        -> END
    }
    #speaker:soren #expr:solene #voice:soren
    As três amostras estão sobre a madeira! Como pretende acender o Frasco do Mar Brilhante?
    + [Seguir o protocolo à risca: ordem exata, zero contaminação.]
        { z1_bancada_biotech == 1:
            ~ score_bio += 1
        }
        ~ biotech_approach = "metodica"
        #speaker:soren #expr:feliz #voice:soren
        Precisão de guardião! Mãos firmes mesmo na areia.
        -> z1_executar_calibracao
    + [Ir no olhômetro e confiar no embalo das ondas.]
        { z1_bancada_biotech == 1:
            ~ score_caos += 1
        }
        ~ biotech_approach = "curiosa"
        #speaker:soren #expr:sem_elmo #voice:soren
        Audaciosa... espero que seus professores não estejam olhando!
        -> z1_executar_calibracao
    + [Misturar devagar, acompanhando o ritmo da maré.]
        { z1_bancada_biotech == 1:
            ~ score_son += 1
        }
        ~ biotech_approach = "poetica"
        #speaker:soren #expr:feliz #voice:soren
        Boa escolha. O mar sempre responde a quem escuta o vento.
        -> z1_executar_calibracao
- else:
    #speaker:narrador #expr:none
    O <cyan>Frasco do Mar Brilhante</cyan> já está aceso em azul-ciano vivo dentro da sua Mochila.
    -> END
}

=== z1_executar_calibracao ===
#minigame:biotech_lab
#item:frasco_mar #speaker:narrador #expr:none
O líquido acende num azul-ciano vivo! O <cyan>Frasco do Mar Brilhante</cyan> entrou na sua Mochila.
-> END

=== z1_rowlet ===
~ ing_brisa_folha = true
#sfx:pokemon_flash #speaker:narrador #expr:none
Uma corujinha perfeitamente esférica desperta de um cochilo em pé, ajeita a gravata de folha e estende uma folhinha perfumada.
#item:baga_restinga #speaker:narrador #expr:none
<gold>Brisa de Folha & Sal</gold> e uma <cyan>Baga da Restinga</cyan> foram guardadas na sua Mochila (+HP e regen).
#speaker:rowlet #expr:fofo #voice:rowlet
Rooow!
+ [Ajeitar a gravatinha de folha com todo o cuidado]
    { z1_rowlet == 1:
        ~ score_son += 1
    }
    #speaker:rowlet #expr:fofo #voice:rowlet
    Hoo-hoo!
    #speaker:narrador #expr:none
    Ele gira a cabeça exatos 180 graus, pisca lentamente e parece muito orgulhoso de si mesmo.
    -> END
+ [Perguntar se ele já sabe voar em formação com o Soren]
    { z1_rowlet == 1:
        ~ score_caos += 1
    }
    #speaker:narrador #expr:none
    Rowlet estufa o peito até ficar perfeitamente redondo.
    #speaker:soren #expr:feliz #voice:soren
    Postura de combate aprovada! Só falta forjar uma insígnia do tamanho de uma azeitona.
    -> END
+ [Analisar silenciosamente a aerodinâmica dessa esfera emplumada]
    { z1_rowlet == 1:
        ~ score_bio += 1
    }
    #speaker:narrador #expr:none
    A física desiste de explicar como ele voa. Rowlet apenas pisca, feliz e redondo.
    -> END

=== z1_pikachu ===
~ ing_brilho_concha = true
#sfx:pokemon_flash #speaker:narrador #expr:none
Pikachu estende uma <gold>Concha de Brilho Azul</gold> com as duas patinhas, soltando faíscas alegres.
#speaker:pikachu #expr:faisca #voice:pikachu
Pika-pi!
+ [Fazer carinho nas bochechas (mesmo com risco de estática)]
    { z1_pikachu == 1:
        ~ score_son += 1
    }
    #item:baga_restinga #speaker:narrador #expr:none
    Um choquinho leve de 100% carinho. Concha e <cyan>Baga da Restinga</cyan> guardadas na Mochila!
    -> END
+ [Perguntar quem subornou ele com ketchup pra vir até a praia]
    { z1_pikachu == 1:
        ~ score_caos += 1
    }
    #speaker:pikachu #expr:faisca #voice:pikachu
    Pika-chu!
    #speaker:narrador #expr:none
    Ele aponta pro norte com as orelhas e faz a maior cara de quem jurou guardar segredo.
    -> END

=== z1_eevee ===
~ ing_agua_mare = true
#speaker:narrador #expr:none
Eevee rola um vidrinho de <gold>Água Cristalina da Maré</gold> até encostar no seu chinelo e abana a cauda.
#speaker:eevee #expr:fofo #voice:eevee
Vee-vee!
+ [Fazer cafuné atrás das orelhas]
    { z1_eevee == 1:
        ~ score_son += 1
    }
    #item:baga_restinga #speaker:narrador #expr:none
    A aventura corre risco real de atrasar três horas por motivos de fofura. Água da maré garantida!
    -> END
+ [Apostar qual evolução combina mais com a noite]
    { z1_eevee == 1:
        ~ score_bio += 1
    }
    #speaker:eevee #expr:fofo #voice:eevee
    Vee!
    #speaker:narrador #expr:none
    Ele olha pro mar azul e depois pras estrelas — indeciso entre Vaporeon e Umbreon.
    -> END

=== z1_soren_intro ===
~ talk_soren += 1
{ talk_soren == 1:
    ~ soren_following = true
    #sfx:quorum_chime #speaker:soren #expr:solene #voice:soren
    Pelas garras de Glaux! Que os ventos... quer dizer — feliz aniversário, Nathália!
    + [Perguntar se pode fazer um cafuné rápido no topo da cabeça]
        ~ score_son += 1
        ~ soren_pets += 1
        #speaker:soren #expr:sem_elmo #voice:soren
        O quê?! Sou um Guardião de Ga'Hoole, não uma almofada de penas!
        #speaker:soren #expr:sem_elmo #voice:soren
        ...Tá, só no topo da cabeça. E não conte pro Ezylryb.
        -> END
    + [Elogiar o acabamento da insígnia do Grande Carvalho]
        ~ score_bio += 1
        #speaker:soren #expr:feliz #voice:soren
        Forjado nas chamas! Se quiser conhecer o bando, suba a trilha norte assim que acender o frasco.
        -> END
    + [Perguntar se ele veio de escolta ou de Uber aéreo]
        ~ score_caos += 1
        #speaker:soren #expr:solene #voice:soren
        Escolta oficial do Grande Carvalho! Acenda o frasco na mesa e nos encontre na trilha norte!
        -> END
- else:
    #speaker:soren #expr:feliz #voice:soren
    { bioprocess_calibrated:
        Frasco aceso! Suba pela trilha norte que o vento do Penhasco de Ga'Hoole espera!
    - else:
        Falta acender o Frasco do Mar Brilhante na Mesa de Praia antes de subirmos!
    }
    + [Fazer mais um cafuné secreto nas penas da cabeça]
        ~ soren_pets += 1
        { soren_pets == 1:
            #fx:portrait_bounce #speaker:soren #expr:sem_elmo #voice:soren
            Ei! Isso é altamente antiprofissional para um Guardião... mas confesso que relaxa as penas!
            -> END
        - else:
            #fx:portrait_bounce #speaker:soren #expr:feliz #voice:soren
            Pronto, agora virei escolta oficial de cafuné também. Vamos nessa, Nathália!
            -> END
        }
    + [Checar o próximo passo da trilha]
        #speaker:soren #expr:solene #voice:soren
        O vento sopra firme para o norte. Assim que estiver pronta, vamos!
        -> END
}

=== z1_gylfie_intro ===
#speaker:gylfie #expr:estrelas #voice:gylfie
Oi, Nathália! Já li todas as constelações desta costa — o vento hoje está a seu favor.
+ [Você e o Rowlet formariam a melhor dupla de voo!]
    { z1_gylfie_intro == 1:
        ~ score_caos += 1
    }
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Se eu conseguir acordar ele antes da decolagem, a gente fecha o bando!
    -> END
+ [Qual estrela está guiando a gente hoje?]
    { z1_gylfie_intro == 1:
        ~ score_son += 1
    }
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Uma bem azul, piscando lá pro norte como se soubesse que a noite de hoje ainda guarda surpresas boas.
    -> END

=== z1_lagartixa ===
~ camera_unlocked = true
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
CORTA! Sou a diretora da <gold>Lagartixa Filmes</gold>! Esse tripé aqui é seu Ponto de Foto!
#speaker:lagartixa #expr:diretora #voice:lagartixa
Segura a luz dourada das 17h! Fica paradinha que essa praia vai pra tela grande!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto salva no Álbum! Nos vemos no próximo tripé da viagem!
-> END

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts == 1:
    #sfx:menu #speaker:narrador #expr:none
    A água morna bate nos tornozelos. Férias são ótimas, mas a trilha lá em cima promete bem mais história.
    -> END
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        ~ easter_eggs_found += 1
        #sfx:doom_chord #speaker:narrador #expr:none
        <gold>FINAL SECRETO #1 — Fuga em Mar Aberto.</gold>
        Você decide abandonar o roteiro, o frasco e a missão para nadar até o horizonte.
        #speaker:soren #expr:solene #voice:soren
        Alto lá! Nem eu, nem o Pikachu, nem o Rowlet vamos assinar relatório de aniversariante fujona!
        #sfx:tape_rewind #speaker:narrador #expr:none
        Uma onda diplomaticamente firme devolve seus chinelos na areia seca.
        -> END
    - else:
        #speaker:soren #expr:feliz #voice:soren
        As ondas seguem dizendo: volta pra trilha, aniversariante!
        -> END
    }
}

=== zona2_entrada ===
#zone:zona2 #bgm:gahoole_ventos #cutscene:cap2_penhasco_gahoole #speaker:narrador #expr:none
Vocês sobem ao <gold>Penhasco de Ga'Hoole</gold>. O vento atlântico sopra agitado nos pinheiros, trazendo cheiro de chuva chegando.
Ai, um chocolate quente faria bem agora... espera, não digite o que estou pensando, isso não era pra tá aq--
#speaker:gylfie #expr:estrelas #voice:gylfie
Olha quem está esperando lá em cima: Ezylryb e o grande Crepúsculo com seu alaúde.
#fx:clear_cutscene
-> END

=== zona2_portal_bloqueado ===
#speaker:ezylryb #expr:sabio #voice:ezylryb
Calma aí. Converse com o velho Lyze e dê um jeito no humor do Crepúsculo primeiro.
-> END

=== z2_barco_ancorado ===
{ not twilight_owl_befriended:
    -> zona2_portal_bloqueado
- else:
    -> z2_rampa_voo
}

=== z2_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>Ponto de Memória — Penhasco de Ga'Hoole</gold>.
As estrelas refletem nas asas das corujas. HP restaurado.
-> END

=== z2_ezylryb ===
~ talk_ezylryb += 1
{ talk_ezylryb == 1:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Hmph. Esperava um mestre de penas penteadas e discurso bonito? A vida real deixa cicatriz e garra faltando.
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Sou Lyze de Kiel — mas pode chamar de Ezylryb mesmo. Toma esta Insígnia do Grande Carvalho.
    #item:insignia_gahoole #speaker:narrador #expr:none
    <gold>Insígnia de Ga'Hoole</gold> guardada na Mochila (-50% dano nas batalhas).
    + [Confiar na moela: sentir o vento antes de calcular.]
        ~ score_son += 1
        ~ gahoole_stance = "instinto"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Ha. <calm>Sinta a moela, garota</calm> — e pare de pedir permissão pro temporal pra sair do lugar.
        -> perguntar_crepusculo
    + [Unir os dois: intuição na moela e dado no caderno.]
        ~ score_bio += 1
        ~ gahoole_stance = "equilibrio"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Esperta. Ler a corrente com a cabeça e segurar a rajada com a moela. Gostei de ver.
        -> perguntar_crepusculo
    + [Perguntar se ele ainda guarda rancor do Bico de Metal.]
        ~ score_caos += 1
        ~ gahoole_stance = "rancor"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Perdi uma garra e ganhei esse olho torto na Batalha das Garras de Gelo.
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Se aquele tirano aparecer no voo, não dê trégua pro capacete de ferro dele.
        -> perguntar_crepusculo
- else:
    { talk_ezylryb == 2:
        ~ easter_eggs_found += 1
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Perdi uma garra e ganhei esse olho torto na guerra, mas nunca perdi o gosto de enfrentar um vento agitado.
    - else:
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        O vento do penhasco hoje está agitado. O que quer saber do velho Ezylryb, garota?
    }
    + [Pedir um segredo de voo em tempestade]
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Não brigue com o vento. Leia a rajada, abra as asas e deixe a moela guiar a curva. Assim que se faz.
        -> END
    + [Perguntar o que o velho guerreiro toma pra aquecer no temporal]
        #fx:portrait_bounce #speaker:ezylryb #expr:sabio #voice:ezylryb
        Uma infusão quente de ervas do Grande Carvalho e um besouro tostado por cima. Dá firmeza até na pior ventania.
        -> END
}
= perguntar_crepusculo
    + [Perguntar por que ele mesmo não vai lá acalmar o Crepúsculo]
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Porque ele não quer ouvir sermão de velho de guerra, quer alguém que entenda de música
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        e saiba baixar a bola dele sem perder o respeito. Vai lá falar com ele —
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        assim que você afinar o juízo daquele bardo, eu mesmo guio o barco com você lá embaixo.
        -> END

=== z2_gylfie_luneta ===
#speaker:gylfie #expr:estrelas #voice:gylfie
Eu vou na frente fazendo o reconhecimento com o Soren.
#speaker:gylfie #expr:estrelas #voice:gylfie
Sendo pequena assim, passo despercebida pelas nuvens e enxergo qualquer perigo antes de todo mundo.
#speaker:gylfie #expr:estrelas #voice:gylfie
Leva minha Pena das Estrelas pra dar sorte na travessia com o velho Ezylryb — a gente se encontra do outro lado.
#item:pena_estrelas #speaker:narrador #expr:none
<cyan>Pena das Estrelas</cyan> guardada na Mochila (ataque astral nas batalhas).
+ [Olhar a enseada ao longe do penhasco]
    { z2_gylfie_luneta == 1:
        ~ score_bio += 1
    }
    #speaker:narrador #expr:none
    A água lá embaixo está no breu total — apenas uma fogueira distante e um traço de fumaça perto da outra praia.
    -> END
+ [Perguntar o que mais aparece no horizonte]
    { z2_gylfie_luneta == 1:
        ~ score_son += 1
    }
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Neblina pesada fechando uma enseada de pedras cinzentas logo adiante —
    #speaker:gylfie #expr:estrelas #voice:gylfie
    e uns clarões estranhos bem mais ao norte, além do alcance da vista.
    -> END

=== z2_twilight_owl ===
{ not twilight_owl_befriended:
    #sfx:owl_hoot #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Um ultraje. Um escândalo literário. Eu sou Crepúsculo, formado com honras na Escola da Vida.
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Estreei muito antes daquele tal de Edward Cullen existir — com alaúde de verdade, garras de batalha e zero purpurina no sol.
    + [Fazer justiça cronológica: "2003 veio bem antes de 2008, Senhor Crepúsculo."]
        ~ score_bio += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Exato. Só porque eu mantive meu nome em português e o vampiro ficou com o título em inglês, todo mundo esquece quem chegou primeiro.
        -> z2_twilight_duelo
    + [Zoar rindo: "Um corujão gigante com alaúde vence fácil um vampiro de ensino médio."]
        ~ score_caos += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Hmph. Penas de batalha impõem muito mais respeito do que ficar brilhando no sol de meio-dia.
        -> z2_twilight_duelo
    + [Pedir pra ouvir uma balada e ajudar a afinar o alaúde]
        ~ score_son += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Finalmente alguém com ouvido. Mostre seu ritmo na arena então, e vamos ver se você ajuda esse bardo a compor algo novo.
        -> z2_twilight_duelo
- else:
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Se algum dia eu cruzar com aquele tal de Edward Cullen mais adiante, vou querer ter uma conversinha civilizada sobre música.
    + [Pedir um acorde épico de aniversário no alaúde]
        #sfx:quorum_chime #fx:portrait_bounce #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        PLIM-PLÃO... ops, deu uma leve desafinada na corda Sol.
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Tava um pouco enferrujado sem ensaiar — obrigado por ajudar a afinar, Nathália. Feliz aniversário.
        -> END
    + [Seguir para a travessia ao norte]
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Asas firmes nos ventos do norte. Boa travessia até a próxima costa, aniversariante.
        -> END
}

=== z2_twilight_duelo ===
#battle:twilight_owl
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Bravo. Você tem ouvido fino e ainda me ajudou a lembrar que eu sei tocar de verdade. A descida ao norte está livre.
-> END

=== z2_lagartixa ===
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
Ventania perfeita no penhasco! Deixa eu enquadrar você com as corujas aqui no tripé!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto registrada no Álbum! Agora vai lá pra descida norte que a travessia tá chamando!
-> END

=== z2_rampa_voo ===
#speaker:soren #expr:feliz #voice:soren
Vou abrir caminho pelos ares e segurar o Bico de Metal se ele aparecer, pra deixar as águas seguras pra você atravessar de barco.
#speaker:gylfie #expr:estrelas #voice:gylfie
Deixa comigo. Ninguém me vê no meio da ventania. Boa travessia, Nathália.
#cutscene:cap2_travessia_barco #speaker:ezylryb #expr:sabio #voice:ezylryb
Segura firme na madeira, garota. Velho ou não, ninguém conhece essas correntes melhor do que eu.
#speaker:narrador #expr:none
Soren corta as nuvens baixas sobre o mar agitado enquanto você e Ezylryb cortam a correnteza no barco.
#fx:clear_cutscene #minigame:owl_flight
-> zona3_entrada

=== zona3_entrada ===
#zone:zona3 #bgm:la_push_lullaby_rain #cutscene:cap3_lapush_bioluminescencia #speaker:narrador #expr:none
Vocês atracam na praia de pedras cinzas de <gold>La Push</gold>. A neblina espessa cobre a costa inteira no clima cinza e chuvoso de 2008.
Alguém realmente fincou a placa da Linha do Tratado na areia.
#fx:clear_cutscene
-> END

=== z3_barco_atracado ===
#speaker:narrador #expr:none
O barco de madeira que trouxe você e o Ezylryb descansa firme na margem de pedras cinzas.
-> END

=== zona3_portal_bloqueado ===
#speaker:soren #expr:solene #voice:soren
A enseada ao sul ainda está apagada! Vá lá acender a maré primeiro!
-> END

=== z3_treaty_line ===
#speaker:narrador #expr:none
Placa branca dupla entre dois postes: <gold>"PROIBIDO VAMPIROS ALÉM DESTE PONTO — LINHA DO TRATADO"</gold>.
Tem o círculo vermelho cortado no topo e o medalhão do lobo Quileute abaixo. Edward e Alice respeitam o limite.
-> END

=== z3_edward ===
~ talk_edward += 1
{ talk_edward == 1:
    #speaker:edward #expr:treaty #voice:edward
    Pelo tratado com os Quileutes, eu e a Alice não cruzamos esta linha na areia.
    #speaker:edward #expr:treaty #voice:edward
    Mas vim desejar feliz aniversário. E aquele corujão Crepúsculo ficou me encarando com cara de processo lá do alto.
- else:
    { jacob_wolf_petted:
        #speaker:edward #expr:treaty #voice:edward
        Sério mesmo que você ficou apertando as orelhas daquele cachorro gigante bem na minha frente?
        #speaker:edward #expr:treaty #voice:edward
        É a pele de um assassino, Nathália, mas hoje vou ficar na sombra pra não competir com o brilho do seu mar.
    - else:
        #speaker:edward #expr:treaty #voice:edward
        A propósito, a Bella gostou muito do seu humor. Aproveita o passeio!
    }
}
+ [Desafiar: "Tenta ler o que eu tô pensando agora!"]
    ~ score_caos += 1
    #fx:portrait_jolt #speaker:edward #expr:treaty #voice:edward
    O quê?! Só... silêncio total?! Ou você tem um escudo mental igual ao da Bella, ou tá tocando rock de POA e biobio juntos aí dentro!
    -> END
+ [Perguntar como está a trégua com o Crepúsculo]
    ~ score_son += 1
    #speaker:edward #expr:treaty #voice:edward
    Respeito a antiguidade do alaúde dele. Hoje ninguém discute datas — é o seu aniversário.
    -> END

=== z3_alice ===
#speaker:alice #expr:visao #voice:alice
Eu já vi sete caixas de presente, um bolo, o look perfeito e o mar acendendo em azul... ops! Dei spoiler da festa de novo.
#speaker:alice #expr:visao #voice:alice
Relaxa, faz parte do meu charme! E o Jacob assinou um salvo-conduto pra todo mundo ir ao píer!
+ [Pedir uma previsão da noite sem spoiler]
    ~ score_son += 1
    #fx:portrait_bounce #speaker:alice #expr:visao #voice:alice
    Posso adiantar que você vai rir muito, ouvir música boa e ganhar um cartão que deu trabalho de madrugada!
    -> END
+ [Perguntar se o salvo-conduto do píer deu trabalho]
    ~ score_bio += 1
    #speaker:alice #expr:visao #voice:alice
    Nada que o Charlie, um bule de chocolate quente e a paz de aniversário não resolvessem rapidinho!
    -> END

=== z3_brilho_neblina ===
~ sparkle_checks += 1
{ sparkle_checks == 1:
    #sfx:menu #speaker:narrador #expr:none
    Um feixe de sol fura a neblina por meio segundo. Algo cintila suspeitosamente entre os pinheiros.
    -> END
- else:
    { not seen_twilight_fakeout:
        ~ seen_twilight_fakeout = true
        ~ easter_eggs_found += 1
        #sfx:doom_chord #speaker:narrador #expr:none
        <cyan>FINAL SECRETO #2 — Encarada Dramática de 2008.</cyan>
        Uma guitarra indie melancólica explode do nada. Todo mundo para de piscar e se encara em silêncio constrangedor.
        #speaker:bella #expr:ironica #voice:bella
        Se alguém soltar "La Push, baby" agora, eu entro nesse mar congelante e encerro a franquia.
        #sfx:tape_rewind #speaker:narrador #expr:none
        O drama colapsa em gargalhada geral.
        -> END
    - else:
        #speaker:narrador #expr:none
        A neblina já entendeu a piada da encarada dramática.
        -> END
    }
}

=== z3_fogueira ===
#speaker:narrador #expr:none
A fogueira de madeira seca estala aquecendo a praia cinza contra o vento do Pacífico.
-> END

=== z3_jacob ===
~ talk_jacob += 1
{ not jacob_wolf_petted:
    #speaker:jacob #expr:fogueira #voice:jacob
    Onde você esteve, Nath?! A fogueira tá acesa te esperando! Leva esse amuleto com você.
    #item:amuleto_quileute #speaker:narrador #expr:none
    <gold>Amuleto da Fogueira</gold> guardado na Mochila (-50% dano nas batalhas).
    + [Pedir pra ele virar lobo fofinho pra ganhar carinho]
        { talk_jacob == 1:
            ~ score_son += 1
        }
        ~ jacob_wolf_petted = true
        #sfx:quorum_chime #speaker:jacob #expr:lobo #voice:jacob
        Auu! Só porque é seu aniversário... mas sem rir das minhas orelhas!
        #speaker:edward #expr:treaty #voice:edward
        Inacreditável. Séculos de tratado ancestral reduzidos a pet shop de praia.
        #speaker:bella #expr:ironica #voice:bella
        Ei! Passei quatro filmes aqui e ele nunca me deixou fazer cafuné assim!
        -> END
    + [Agradecer por ele ter vindo na versão cabelo comprido de 2008]
        { talk_jacob == 1:
            ~ score_caos += 1
        }
        #speaker:jacob #expr:fogueira #voice:jacob
        Clássico é clássico! E prometo não dizer "La Push, baby" nenhuma vez hoje.
        -> END
    + [Conferir se o salvo-conduto está regularizado]
        { talk_jacob == 1:
            ~ score_bio += 1
        }
        #speaker:jacob #expr:fogueira #voice:jacob
        Tudo assinado e carimbado pra você seguir viagem em paz. Até o Edward jurou se comportar hoje.
        -> END
- else:
    #speaker:jacob #expr:lobo #voice:jacob
    <wave>Woooof!</wave> (O lobo balança o rabo na areia, esperando a próxima brincadeira.)
    + [Coçar atrás das orelhas de lobo]
        ~ wolf_play_count += 1
        #sfx:molly_purr #fx:portrait_bounce #speaker:jacob #expr:lobo #voice:jacob
        { wolf_play_count == 1:
            Grrrr... quer dizer, auu! Tá bom, bem atrás da orelha direita é covardia!
        - else:
            A perna traseira já começou a bater sozinha na areia. Lobos têm orgulho, Nath!
        }
        -> END
    + [Jogar um graveto na areia pra ele buscar]
        #fx:portrait_jolt #speaker:jacob #expr:lobo #voice:jacob
        WOOF! ...Ei! Peguei no reflexo! Eu sou um metamorfo Quileute, não um golden retriever!
        #speaker:edward #expr:treaty #voice:edward
        Confesso que essa valeu o preço do ingresso.
        -> END
    + [Pedir um uivo oficial de aniversário]
        #sfx:quorum_chime #fx:portrait_bounce #speaker:jacob #expr:lobo #voice:jacob
        AUUUUUUUU! Feliz aniversário, Nathália!
        -> END
}

=== z3_bella ===
~ talk_bella += 1
{ talk_bella == 1:
    #speaker:bella #expr:ironica #voice:bella
    Essa neblina cinza, esse frio úmido... você também acha que tá faltando uma pipoca e um drama desnecessário?
    + [Assumir a nostalgia: "Reveria todos os filmes rindo e feliz!"]
        ~ score_son += 1
        ~ twilight_stance = "nostalgic"
        #speaker:bella #expr:ironica #voice:bella
        Justo. Essa estética de 2008 tem um conforto estranhamente acolhedor. Feliz aniversário, Nathália!
        -> END
    + [Zoar com carinho: "Só falta morder o lábio e sair na chuva sem guarda-chuva!"]
        ~ score_caos += 1
        ~ twilight_stance = "roast"
        #speaker:bella #expr:ironica #voice:bella
        Ei, morder o lábio é marca registrada! Mas hoje é seu dia — zero drama, prometo.
        -> END
- else:
    { jacob_wolf_petted:
        #speaker:bella #expr:ironica #voice:bella
        Olha o Jacob todo derretido com o seu cafuné... Feliz aniversário, Nathália!
        -> END
    - else:
        #speaker:bella #expr:ironica #voice:bella
        Feliz aniversário, Nathália. Aproveita o resto da viagem sem drama!
        -> END
    }
}

=== z3_charlie ===
#speaker:charlie #expr:pai #voice:charlie
Trouxe casaco? Não confio nesse vento. Botei chocolate quente na térmica — e nenhum vampiro chegou perto do bule.
#item:chocolate_charlie #speaker:narrador #expr:none
<gold>Chocolate Quente do Charlie</gold> guardado na Mochila (+HP e regeneração).
+ [Aceitar o chocolate quente e agradecer ao único adulto sensato de Forks]
    { z3_charlie == 1:
        ~ score_son += 1
    }
    #speaker:charlie #expr:pai #voice:charlie
    Disponha. Se aquele garoto pálido começar com discurso esquisito, me chama.
    -> END
+ [Pedir a fórmula exata do café de delegacia]
    { z3_charlie == 1:
        ~ score_bio += 1
    }
    #speaker:charlie #expr:pai #voice:charlie
    Pó forte, caneca lascada e paciência de pai pra adolescente dramático. Nunca falha.
    -> END

=== z3_lagartixa ===
~ camera_unlocked = true
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
CORTA! A Linha do Tratado, a fogueira e a neblina cinza no mesmo plano! Cinema puro!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Enquadramento impecável! Essa vai direto pro seu Álbum!
-> END

=== z3_garrafa_klein ===
#sfx:quorum_chime #speaker:narrador #expr:none
Uma <cyan>Garrafa de Klein</cyan> de vidro marinho — superfície sem dentro nem fora, sem fronteira.
#speaker:soren #expr:sem_elmo #voice:soren
Não entendi nada de geometria, mas esse vidro tem a mesma cor daquela luz estranha que brilha lá adiante ao norte.
-> END

=== z3_mare_apagada ===
{ not bioprocess_solve:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Olha a enseada no breu. Pontinhos azuis perdidos na água, fracos demais pra acender sozinhos.
    #speaker:narrador #expr:none
    Detecção de quórum em ação: essas bactérias marinhas não têm defeito algum.
    Só precisam se juntar até atingir densidade crítica para acender o mar inteiro!
    #battle:quorum_tide
    #sfx:quorum_chime #speaker:narrador #expr:none
    A crista inteira das ondas acende num azul-ciano elétrico!
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    <calm>Viu só, garota? Uma luz sozinha já carrega o brilho — mas em bando, ela acende o oceano inteiro.</calm>
    -> END
- else:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    O mar está aceso! Siga pela trilha norte pra ouvir o som da Cidade Baixa.
    -> END
}

=== zona4_entrada ===
#zone:zona4 #bgm:astra_garrafa_klein #cutscene:cap4_palco_bandas #speaker:narrador #expr:none
Um beco de tijolo da <gold>Cidade Baixa</gold> se abre sob um vitral triangular rosa e ciano.
No mesmo palco: Astra Centauri, QEVA? e Warpaint.
#fx:clear_cutscene
-> END

=== zona4_portal_bloqueado ===
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Ei! Sobe lá no console do palco pra tocar ou dançar uma música com a gente primeiro!
-> END

=== z4_vitral_klein ===
~ inspect_vitral_count += 1
{ inspect_vitral_count == 1:
    #speaker:narrador #expr:none
    O vitral triangular rosa e ciano projeta uma <cyan>Garrafa de Klein</cyan> luminosa no tijolo do bar —
    devolvendo cor ao que antes era só cinza, preto e branco.
    -> END
- else:
    #speaker:narrador #expr:none
    Preso nas memórias, a maré envolve tudo lá fora... mas aqui dentro o coração segue pulsando e resistindo no ritmo do som.
    -> END
}

=== z4_bar_gloria ===
~ inspect_gloria_count += 1
{ inspect_gloria_count == 1:
    #speaker:narrador #expr:none
    Cartaz colado com fita crepe no tijolo: <gold>"Bar Glória — Rua General Lima e Silva • Especial 12/01"</gold>.
    -> END
- else:
    { inspect_gloria_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:narrador #expr:none
    No verso está anotado à caneta: <cyan>"Chimarrão liberado no camarim. Proibido pedir Toca Raul."</cyan>
    -> END
}

=== z4_alvaro ===
~ talk_alvaro += 1
{ talk_alvaro == 1:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    E aí, Nathália! Trouxemos <cyan>Garrafa de Klein</cyan> e <cyan>Pelas Minhas Mãos</cyan> direto de POA pro seu dia!
    { not ganhou_palheta_bandas:
        ~ ganhou_palheta_bandas = true
        #item:palheta_jaguar #speaker:narrador #expr:none
        <gold>Palheta & Vinil Indie</gold> guardada na Mochila em nome das três bandas (acorde nas batalhas).
    }
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    Eu puxo no microfone e você completa comigo:
    -> z4_alvaro_canta_1
- else:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    O console ali no palco já está ligado com todas as seis faixas. Escolhe lá!
    -> END
}

=== z4_alvaro_canta_1 ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
🎵 "Perdi a chave de casa... e agora tô preso nas minhas..." 🎵
+ ["memórias! Esse vendaval levantou o telhado!"]
    -> z4_alvaro_canta_2
* ["contas atrasadas do mês!"]
    #speaker:narrador #expr:none
    tu tá errando de propósito ou clicou sem querer nessa opção né?
    -> z4_alvaro_canta_1
* ["chaves reserva!"]
    #speaker:narrador #expr:none
    não acredito, fake news isso.
    -> z4_alvaro_canta_1

=== z4_alvaro_canta_2 ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
🎵 "Os dias vão, o tempo vai passando... O que era colorido..." 🎵
+ ["Agora é cinza, preto e branco!"]
    -> z4_alvaro_canta_3
* ["Agora virou neon rosa e ciano!"]
    #speaker:narrador #expr:none
    ai, então tu não sabe a letra :( ?
    -> z4_alvaro_canta_2
* ["Agora tá em 4K UHD!"]
    #speaker:narrador #expr:none
    ei, eu coloquei essa opção só de meme, não era pra clicar nela kkkkk
    -> z4_alvaro_canta_2

=== z4_alvaro_canta_3 ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
🎵 "Mas, por que que, lá no fundo, ainda sinto um coração..." 🎵
+ ["Pulsando, resistindo, lutando contra essa prisão!"]
    ~ score_son += 1
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    Mandou bem demais, Nathália!
    -> END
* ["Batendo acelerado só por causa do café!"]
    #speaker:narrador #expr:none
    alô? fã número 1? acho que alguém hackeou o controle da Nathália
    -> z4_alvaro_canta_3
* ["Pedindo mais uma rodada no balcão!"]
    #speaker:narrador #expr:none
    tá bom, confessa: tu só queria ver o que eu ia escrever se tu errasse né?
    -> z4_alvaro_canta_3

=== z4_isabela ===
#speaker:isabela_astra #expr:poa #voice:isabela_astra
O que foi não volta, mas hoje a noite inteira brilha pelas nossas mãos. Feliz aniversário, Nathália!
+ [Mandar um brinde pro som de Porto Alegre no beco]
    ~ score_son += 1
    #fx:portrait_bounce #speaker:isabela_astra #expr:poa #voice:isabela_astra
    Um brinde! Aproveita o show.
    -> END
+ [Prometer cantar alto da primeira fila]
    ~ score_caos += 1
    #speaker:isabela_astra #expr:poa #voice:isabela_astra
    É disso que a banda gosta. Voz solta e sem timidez hoje.
    -> END

=== z4_caetano ===
~ caetano_met = true
#speaker:caetano_astra #expr:poa #voice:caetano_astra
E aí, Nathália! Equilibrando o baixo num ombro e a cuia no outro — logística gaúcha de palco!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
<gold>"Amanhã é quarta-feira, minha bacana!"</gold> Feliz aniversário!
#speaker:lagartixa #expr:diretora #voice:lagartixa
É isso aí. <aside>(ela faz um joinha que nem no meme)</aside>
#item:chimarrao_caetano #speaker:narrador #expr:none
<gold>Chimarrão do Caetano</gold> guardado na Mochila (+HP e regeneração).
+ [Aceitar um gole de chimarrão no camarim antes do show]
    { z4_caetano == 1:
        ~ score_caos += 1
    }
    #speaker:caetano_astra #expr:poa #voice:caetano_astra
    Bem cevado e na temperatura certa! Patrimônio da Cidade Baixa — agora bora fazer essa rua tremer!
    -> END
+ [Elogiar a sustentação do grave em Garrafa de Klein]
    { z4_caetano == 1:
        ~ score_bio += 1
    }
    #speaker:caetano_astra #expr:poa #voice:caetano_astra
    Valeu demais! Quando a casa enche e o baixo segura a volta inteira, não tem sensação igual.
    -> END

=== z4_milena ===
~ qeva_met = true
#speaker:milena_qeva #expr:qeva #voice:milena_qeva
Oi, Nathália! Feliz aniversário. Bom demais tocar Anjo Azul e O Tempo nas Minhas Mãos aqui hoje.
+ [Dizer que ama as duas faixas]
    { z4_milena == 1:
        ~ score_son += 1
    }
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    <wave>As duas já estão no console esperando você — tocando junto ou na pista.</wave>
    -> END
+ [Comentar que esse line-up parece um sonho]
    { z4_milena == 1:
        ~ score_caos += 1
    }
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    E ainda é só o começo da noite. Escolhe uma música lá no palco quando quiser.
    -> END

=== z4_conrad ===
~ qeva_met = true
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Bateria afinada e baquetas na mão — só esperando você dar o sinal pra puxar <cyan>O Tempo nas Minhas Mãos</cyan>.
+ [Pedir a contagem clássica de "1, 2, 3, 4!" nas baquetas]
    ~ score_caos += 1
    #sfx:menu #fx:portrait_bounce #speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
    TÁCK-TÁCK-TÁCK-TÁCK! Agora o beco inteiro entrou no tempo.
    -> END
+ [Elogiar o som da bateria no beco]
    ~ score_bio += 1
    #speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
    Tijolo aparente dá uma acústica ótima pra tocar ao vivo.
    -> END

=== z4_vitor ===
~ qeva_met = true
#speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
Grave plugado e tudo pronto por aqui. Só escolher a faixa no console.
+ [Testar um acorde grave no tablado]
    ~ score_bio += 1
    #sfx:quorum_chime #fx:portrait_bounce #speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
    BUMMM. Sentiu o grave passar pela madeira do palco?
    -> END
+ [Combinar de se jogar no modo dança no console]
    ~ score_son += 1
    #speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
    Fechado. O palco aceita guitarra e dança hoje.
    -> END

=== z4_emily ===
~ talk_emily += 1
{ talk_emily == 1:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    Guitarra afinada e pronta pra <cyan>Common Blue</cyan> e <cyan>Undertow</cyan>. Feliz aniversário, Nathália.
    { not ganhou_palheta_bandas:
        ~ ganhou_palheta_bandas = true
        #item:palheta_jaguar #speaker:narrador #expr:none
        <gold>Palheta & Vinil Indie</gold> guardada na Mochila em nome das três bandas.
    }
    + [Pedir uma demonstração rápida da guitarra]
        ~ score_bio += 1
        #sfx:quorum_chime #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
        <wave>Shhhhh-blim...</wave> pronta pro show.
        -> END
    + [Dizer que Common Blue combina com a noite]
        ~ score_son += 1
        #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
        As duas faixas já estão no console esperando você.
        -> END
- else:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    <cyan>Common Blue</cyan> e <cyan>Undertow</cyan> já estão prontas no console.
    -> END
}

=== z4_jennylee ===
~ talk_jenny += 1
{ talk_jenny == 1:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    O baixo de Undertow tá pronto aqui na Cidade Baixa. Sobe lá no console quando quiser tocar ou dançar.
    + [Dizer que o baixo de Undertow mora na sua cabeça]
        ~ score_son += 1
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Melhor elogio possível. Vamos segurar esse groove juntas.
        -> END
    + [Perguntar se já tá tudo pronto pro som]
        ~ score_bio += 1
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Tudo no ponto. Só escolher a música lá no console.
        -> END
- else:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    O baixo já está no ponto. Só escolher a música no console.
    -> END
}

=== z4_theresa ===
#speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
Tocar num beco com chimarrão no camarim é inédito pra gente. Feliz aniversário, Nathália.
+ [Perguntar o que ela achou do chimarrão gaúcho]
    ~ score_caos += 1
    #fx:portrait_bounce #speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
    Forte e quente — acorda bem antes de subir no palco.
    -> END
+ [Agradecer por virem tocar no aniversário]
    ~ score_son += 1
    #speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
    Bom demais dividir esse palco hoje.
    -> END

=== z4_stella ===
#speaker:warpaint_stella #expr:stella #voice:warpaint_stella
Pratos no lugar, tempo contado. Pode subir sem medo de perder o compasso.
+ [Bater um hi-hat rápido no ritmo]
    ~ score_caos += 1
    #sfx:menu #fx:portrait_bounce #speaker:warpaint_stella #expr:stella #voice:warpaint_stella
    Tss-tss-TÁ! Bateria trancada no pulso. Pode escolher a música no console.
    -> END
+ [Elogiar o groove ao vivo]
    ~ score_bio += 1
    #speaker:warpaint_stella #expr:stella #voice:warpaint_stella
    Valeu. Quando a banda respira junta, tudo flui fácil.
    -> END

=== z4_astra_banda ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Bateria e guitarra base da Astra Centauri já estão passadas de som pro show!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
Com o quinteto completo no tablado, o som de Porto Alegre vai tremer o quarteirão!
-> END

=== z4_lagartixa_palco ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Luz rosa, luz ciano, chimarrão e guitarras! Vem pro tripé registrar o show!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Clássica capa de álbum indie! Salva com carinho no seu Álbum!
-> END

=== z4_palco_guitar_hero ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Palco liberado, Nathália! Qual das 6 músicas você quer puxar agora?
+ [Astra Centauri — "Garrafa de Klein"]
    ~ pending_stage_song = "astra"
    ~ music_vibe = "astra"
    -> z4_escolher_modo
+ [Astra Centauri — "Pelas Minhas Mãos"]
    ~ pending_stage_song = "pelas_maos"
    ~ music_vibe = "astra"
    -> z4_escolher_modo
+ [QEVA? — "Anjo Azul"]
    ~ pending_stage_song = "qeva_anjo"
    ~ music_vibe = "qeva"
    -> z4_escolher_modo
+ [QEVA? — "O Tempo nas Minhas Mãos"]
    ~ pending_stage_song = "qeva_tempo"
    ~ music_vibe = "qeva"
    -> z4_escolher_modo
+ [Warpaint — "Common Blue"]
    ~ pending_stage_song = "warpaint_common"
    ~ music_vibe = "warpaint"
    -> z4_escolher_modo
+ [Warpaint — "Undertow"]
    ~ pending_stage_song = "warpaint_undertow"
    ~ music_vibe = "warpaint"
    -> z4_escolher_modo
+ [Voltar a conversar com as bandas]
    -> END

=== z4_escolher_modo ===
#speaker:milena_qeva #expr:qeva #voice:milena_qeva
Como você quer curtir essa faixa no palco agora?
+ [🎸 Tocar junto da banda]
    ~ last_stage_mode = "play"
    -> z4_executar_play
+ [💃 Só dançar]
    ~ last_stage_mode = "dance"
    -> z4_executar_dance
+ [Deixar pra depois]
    -> END

=== z4_executar_play ===
{ pending_stage_song == "astra":
    #minigame:guitar_astra
}
{ pending_stage_song == "pelas_maos":
    #minigame:guitar_pelas_maos
}
{ pending_stage_song == "qeva_anjo":
    #minigame:guitar_qeva_anjo
}
{ pending_stage_song == "qeva_tempo":
    #minigame:guitar_qeva_tempo
}
{ pending_stage_song == "warpaint_common":
    #minigame:guitar_warpaint_common
}
{ pending_stage_song == "warpaint_undertow":
    #minigame:guitar_warpaint_undertow
}
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Bah, destruiu no palco, Nath! Só que olha ali nos fundos do bar...
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
aquela porta não tava ali antes não, e tem um pessoal de capa e roupa antiga te chamando lá na frente!
-> END

=== z4_executar_dance ===
{ pending_stage_song == "astra":
    #minigame:dance_astra
}
{ pending_stage_song == "pelas_maos":
    #minigame:dance_pelas_maos
}
{ pending_stage_song == "qeva_anjo":
    #minigame:dance_qeva_anjo
}
{ pending_stage_song == "qeva_tempo":
    #minigame:dance_qeva_tempo
}
{ pending_stage_song == "warpaint_common":
    #minigame:dance_warpaint_common
}
{ pending_stage_song == "warpaint_undertow":
    #minigame:dance_warpaint_undertow
}
#speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
Mandou muito bem, Nath.
#speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
Aliás, olha ali atrás no fundo do bar: tem uma porta brilhando e um pessoal vestido como em outra época acenando pra você.
-> END

=== zona_lotr_entrada ===
#zone:zona_lotr #bgm:lotr_valfenda_caminhos #cutscene:cap_lotr_terra_media #speaker:narrador #expr:none
Um arco élfico entre árvores Mallorn douradas abre a <gold>Estrada de Valfenda & Condado</gold>. Há cheiro de fogueira e folhas de outono.
#speaker:soren #expr:feliz #voice:soren
Até as estrelas aqui têm nome élfico! E tem um mago bem alto nos esperando logo ali!
#fx:clear_cutscene
-> END

=== zona_lotr_portal_bloqueado ===
#speaker:gandalf #expr:sabio #voice:gandalf
Ainda não, viajante! Reúna a Comitiva e acenda os fogos de dragão comigo antes de seguir!
-> END

=== z_lotr_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>Ponto de Memória — Estrada de Valfenda</gold>.
O som da flauta pastoral e da harpa renova seu fôlego. HP restaurado.
-> END

=== z_lotr_gandalf ===
~ talk_gandalf += 1
{ not lotr_fellowship_sealed:
    #sfx:staff_chime #speaker:gandalf #expr:sabio #voice:gandalf
    <calm>Um mago nunca se atrasa, Nathália Bolseiro-de-coração. Nem se adianta.</calm>
    #speaker:gandalf #expr:sabio #voice:gandalf
    Ele chega exatamente quando pretende chegar — e jamais perderia um aniversário com boa música!
    #speaker:gandalf #expr:fogos #voice:gandalf
    Tudo o que temos de decidir é o que fazer com o tempo que nos é dado.
    #speaker:gandalf #expr:fogos #voice:gandalf
    Antes de eu acender os fogos de dragão, me diga o que faz uma noite valer a pena:
    + [Fogos de dragão grandes o bastante pra assustar os Sacola-Bolseiro!]
        { talk_gandalf == 1:
            ~ score_caos += 1
        }
        ~ lotr_gift_choice = "fogos"
        -> z_lotr_gandalf_batalha
    + [Uma caminhada sem pressa, bons amigos e comida decente!]
        { talk_gandalf == 1:
            ~ score_son += 1
        }
        ~ lotr_gift_choice = "caminhada"
        -> z_lotr_gandalf_batalha
    + [Misturar magia antiga com método científico!]
        { talk_gandalf == 1:
            ~ score_bio += 1
        }
        ~ lotr_gift_choice = "sabedoria"
        -> z_lotr_gandalf_batalha
- else:
    #sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
    O portão norte para Verona já brilha com meus fogos! Nos vemos adiante, amiga!
    + [Pedir pra soltar um fogo de dragão extra agora!]
        ~ gandalf_extra_fireworks += 1
        #sfx:firework_pop #fx:portrait_bounce #speaker:gandalf #expr:fogos #voice:gandalf
        { gandalf_extra_fireworks == 1:
            FSHHH-BOOM! Um beija-flor dourado de centelhas sobrevoa as árvores Mallorn!
        - else:
            KABOOM! Uma coruja inteira de fogo azul-ciano desenha "12/01" no céu de Valfenda!
        }
        -> END
    + [Seguir rumo a Verona]
        #speaker:gandalf #expr:sabio #voice:gandalf
        Vá em frente, viajante. A cortina de Verona já vai se abrir!
        -> END
}

=== z_lotr_gandalf_batalha ===
#speaker:gandalf #expr:fogos #voice:gandalf
Excelente escolha! Mostre à Comitiva a alegria de hoje no círculo de fogos!
#battle:lotr_council
~ lotr_fellowship_sealed = true
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
<gold>BOOM!</gold> Dragões dourados e borboletas de luz cruzam o céu de Valfenda — muito melhor que os 111 anos do Bilbo!
-> END

=== z_lotr_frodo ===
#speaker:frodo #expr:bolseiro #voice:frodo
Feliz aniversário, Nathália! Trouxe um Broche de Folha Élfica de Lothlórien pra te acompanhar na estrada.
#item:broche_elfico #speaker:narrador #expr:none
<gold>Broche de Folha Élfica</gold> guardado na Mochila (-50% dano nas batalhas).
+ [Comparar com a festa de 111 anos do Bilbo]
    { z_lotr_frodo == 1:
        ~ score_caos += 1
    }
    #speaker:frodo #expr:bolseiro #voice:frodo
    Se você não sumir no meio do discurso usando um anel mágico, já vai ser mais tranquila que a do Tio Bilbo!
    -> END
+ [Elogiar a coragem dele e a amizade com o Sam]
    { z_lotr_frodo == 1:
        ~ score_son += 1
    }
    #speaker:frodo #expr:bolseiro #voice:frodo
    Ninguém cruza a Terra-média sozinho. Com amigos por perto, até o caminho mais longo fica leve!
    -> END

=== z_lotr_sam ===
#speaker:sam #expr:leal #voice:sam
A senhorita não vai andar até Verona de estômago vazio sob minha supervisão! Toma Pão de Lembas pra viagem.
#item:lembas_athelas #speaker:narrador #expr:none
<gold>Pão de Lembas</gold> guardado na Mochila (+HP e regeneração).
+ [Aceitar o Pão de Lembas]
    { z_lotr_sam == 1:
        ~ score_son += 1
    }
    #speaker:sam #expr:leal #voice:sam
    Uma mordidinha sustenta um homem crescido! ...Mas o Pippin já comeu quatro, então guardei o restante bem escondido na mochila.
    -> END
+ [Pedir ensopado de BA-TA-TAS!]
    { z_lotr_sam == 1:
        ~ score_caos += 1
    }
    #speaker:sam #expr:leal #voice:sam
    <shake>BA-TA-TAS!</shake> Cozidas, amassadas, num bom ensopado! Finalmente alguém que entende o que importa!
    -> END

=== z_lotr_aragorn ===
~ talk_aragorn += 1
#speaker:aragorn #expr:passolargo #voice:aragorn
Colhi <gold>Athelas</gold> perto do riacho — Folha-de-Rei. Muitos chamam de mato, até precisarem da infusão em água quente.
+ [Elogiar a extração de metabólitos voláteis por infusão]
    { talk_aragorn == 1:
        ~ score_bio += 1
    }
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Ha! Em Gondor chamam de cura dos reis; gostei mais do seu nome. Feliz aniversário, sábia da costa!
    -> END
+ [Agradecer o cuidado dele com a comitiva]
    { talk_aragorn == 1:
        ~ score_son += 1
    }
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Você tem o mesmo espírito de quem protege os amigos sem fazer alarde. E, prometo, hoje ninguém vai chutar capacete.
    -> END

=== z_lotr_legolas_gimli ===
#speaker:gimli #expr:anao #voice:gimli
Esse elfo metido já contou dezessete faíscas de fogos, mas eu acertei dezoito velinhas de primeira!
#speaker:legolas #expr:elfo #voice:legolas
Isso ainda conta como apenas um bolo de aniversário, Mestre Anão.
+ [Propor empate oficial em honra ao aniversário]
    { z_lotr_legolas_gimli == 1:
        ~ score_son += 1
    }
    #speaker:gimli #expr:anao #voice:gimli
    Dividir o pódio com um elfo? Hmph... por você, Nathália, eu ergo o caneco!
    #speaker:legolas #expr:elfo #voice:legolas
    E que essa amizade dure mais que as árvores de Lothlórien!
    -> END
    + [Perguntar quem corta o bolo melhor: arco ou machado]
        { z_lotr_legolas_gimli == 1:
            ~ score_caos += 1
        }
        #speaker:gimli #expr:anao #voice:gimli
        Machado garante fatias honestas! Pena que já tentaram confiscar o meu e me deram uma espátula de plástico.
        -> END

=== z_lotr_legolas ===
{ not z_lotr_legolas_gimli:
    -> z_lotr_legolas_gimli
- else:
    #speaker:legolas #expr:elfo #voice:legolas
    Um vento doce sopra do norte... meus olhos élficos avistam um banquete inteiro sendo preparado mais adiante!
    + [Perguntar quantas coxinhas os olhos élficos avistaram]
        #fx:portrait_bounce #speaker:legolas #expr:elfo #voice:legolas
        Cento e doze! E nenhuma caiu das bandejas ainda — por enquanto.
        -> END
    + [Agradecer a escolta élfica na estrada]
        #speaker:legolas #expr:elfo #voice:legolas
        Sempre às ordens de uma amiga verdadeira da Comitiva!
        -> END
}

=== z_lotr_gimli ===
{ not z_lotr_legolas_gimli:
    -> z_lotr_legolas_gimli
- else:
    #speaker:gimli #expr:anao #voice:gimli
    Um anão nunca recusa boa festa! Pode contar com o meu machado — e principalmente com o meu garfo!
    + [Garantir que tem mesa farta esperando mais adiante]
        #fx:portrait_bounce #speaker:gimli #expr:anao #voice:gimli
        Música para os meus ouvidos! Anão bem alimentado faz a festa render até o amanhecer!
        -> END
    + [Brincar com a contagem de velinhas dele]
        #speaker:gimli #expr:anao #voice:gimli
        Dezoito! E o elfo que não me venha tentar contar por metade!
        -> END
}

=== z_lotr_enigma_durin ===
{ not lotr_riddle_solved:
    #speaker:narrador #expr:none
    Na pedra antiga, letras prateadas brilham: <cyan>"Fale, amigo, e entre."</cyan>
    + [Dizer "Mellon" (Amigo em élfico)]
        ~ lotr_riddle_solved = true
        #sfx:staff_chime #speaker:gandalf #expr:sabio #voice:gandalf
        <gold>Mellon!</gold> A pedra brilha em prata. Se fosse só isso em Moria, eu teria economizado metade dos cabelos brancos!
        -> END
    + [Chutar "Meio de cultura com ágar!"]
        #sfx:menu #speaker:narrador #expr:none
        A pedra pisca confusa em azul de laboratório, quase cultiva uma colônia de musgo, mas continua fechada.
        -> END
    + [Chutar "Batata frita com cheddar!"]
        #speaker:sam #expr:leal #voice:sam
        Excelente pedida, senhorita, mas acho que os elfos queriam "amigo" no idioma deles!
        -> END
- else:
    #speaker:narrador #expr:none
    A inscrição <cyan>"Mellon"</cyan> reluz suavemente em prata sob as folhas douradas.
    -> END
}

=== z_lotr_mesa_lembas ===
~ inspect_lembas_count += 1
{ inspect_lembas_count == 1:
    #speaker:narrador #expr:none
    Pães de <gold>Lembas</gold> em folhas de Mallorn e tortas quentes de maçã do Condado.
    -> END
- else:
    { inspect_lembas_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:sam #expr:leal #voice:sam
    O Pippin me fez jurar que não ia faltar primeiro café da manhã, segundo café da manhã nem o lanche das onze!
    -> END
}

=== z_lotr_fogos ===
#sfx:firework_pop #speaker:narrador #expr:none
Caixotes de fogos do Gandalf com selos <gold>"G"</gold> soltam centelhas seguras e douradas!
-> END

=== z_lotr_lagartixa ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Luz dourada de Mallorn e chapéu de mago! Essa tomada é... precioooosa!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Pronto! Foto da Terra-média guardada no seu Álbum!
-> END

=== zona5_entrada ===
#zone:zona5 #bgm:verona_belle_epoque #cutscene:cap5_verona_sacada #speaker:narrador #expr:none
Lampiões âmbar iluminam um pátio renascentista de <gold>Verona</gold> em estilo Belle Époque.
#speaker:julieta #expr:afiada #voice:julieta
Ó Lua inconstante, testemunha de tantas desgraças... hoje estás proibida de estragar a noite da Nathália!
#speaker:julieta #expr:afiada #voice:julieta
Sem tragédia em minha sacada!
#fx:clear_cutscene
-> END

=== zona5_portal_bloqueado ===
#speaker:julieta #expr:afiada #voice:julieta
Alto lá, viajante! Nenhum passo além destas pedras enquanto o destino cruel ainda exigir lágrimas no Ato V!
#speaker:julieta #expr:afiada #voice:julieta
Vem até o centro da sacada reescrever esta peça — ou juro pelas estrelas de Verona que esta cortina não se abre!
-> END

=== z5_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>Ponto de Memória — Pátio de Verona</gold>.
A brisa noturna entre a hera e os lampiões âmbar acalma o fôlego. HP restaurado.
-> END

=== z5_julieta ===
~ talk_julieta += 1
{ talk_julieta == 1:
    #speaker:julieta #expr:afiada #voice:julieta
    Se o Romeu ousar jurar pela lua inconstante mais uma vez, eu mesma rasgo o pergaminho do destino com esta Caneta de Final Feliz!
    #item:caneta_verona #speaker:narrador #expr:none
    <gold>Caneta de Final Feliz</gold> guardada na Mochila.
    + [Aplaudir o senso prático dela contra discursos lunares]
        ~ score_bio += 1
        #speaker:julieta #expr:afiada #voice:julieta
        Pois é! Quatro dias de paixão fulminante, duas famílias em guerra, e ninguém olhou pro lado?!
        #speaker:plateia #expr:none #voice:plateia
        "FINALMENTE ALGUÉM COM BOM SENSO!" (grita alguém do mezanino)
        -> END
    + [Oferecer confete dourado pra cancelar o Ato V inteiro]
        ~ score_caos += 1
        #speaker:julieta #expr:afiada #voice:julieta
        Fechado! Já mandei um pombo-correio expresso pro Frei Lourenço — nada de mensageiro retido na estrada arruinando o nosso último ato!
        #speaker:plateia #expr:none #voice:plateia
        <aside>(aplausos e assovios comemorando o fim da tragédia)</aside>
        -> END
- else:
    #speaker:julieta #expr:afiada #voice:julieta
    O grande encerramento da noite já nos aguarda além das cortinas. Vamos fechar esta cena com glória!
    + [Combinar de sentar juntas depois das cortinas]
        #fx:portrait_bounce #speaker:julieta #expr:afiada #voice:julieta
        Combinado! E se alguém tentar fazer discurso trágico, eu corto com a Caneta de Final Feliz.
        -> END
    + [Partir para a sacada]
        #speaker:julieta #expr:afiada #voice:julieta
        Nos vemos no centro do palco, Nathália.
        -> END
}

=== z5_romeu ===
#speaker:romeu #expr:teatral #voice:romeu
Ó céus! Ó cruel gravidade que me prende ao chão!
#speaker:romeu #expr:teatral #voice:romeu
Que luz irrompe daquela janela, e por que me faltam asas de poesia para escalar tamanha sacada?!
+ [Apontar em silêncio para a escada de madeira encostada na parede]
    { z5_romeu == 1:
        ~ score_bio += 1
    }
    #speaker:romeu #expr:teatral #voice:romeu
    Ó cruel arquitetura! Como alcançarei tamanha altura se não possuo asas, nem corda, nem um cavalo alado capaz de vencer este abismo?!
    #speaker:narrador #expr:none
    nossa, que absurdo <aside>(mastiga pipoca)</aside> o cara não vê que tem uma escada bem na frente dele!? Ops, pode continuar.
    #speaker:romeu #expr:teatral #voice:romeu
    ...Espera. Aquilo ali encostado na parede é... uma escada de madeira?! Ó infâmia da minha visão periférica!
    #speaker:plateia #expr:none #voice:plateia
    <aside>(risos abafados e alguém da primeira fila murmurando: "todo ensaio é a mesma coisa...")</aside>
    -> END
+ [Sugerir pedir carona pro Soren]
    { z5_romeu == 1:
        ~ score_caos += 1
    }
    #speaker:soren #expr:solene #voice:soren
    Nem olhe pra mim. Um Guardião de Ga'Hoole não serve de escada pra romance dramático.
    #speaker:plateia #expr:none #voice:plateia
    OOOH! <aside>(vaias divertidas da arquibancada pro Soren;</aside>
    #speaker:plateia #expr:none #voice:plateia
    <aside>ele puxa as duas asas pra cima cobrindo o rosto e dá um passo pra trás, se escondendo atrás da Nathália)</aside>
    + + [🛡️ Proteger o Soren da plateia]
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Ei, calma aí! Ele já enfrentou tempestade e Bico de Metal hoje — deixem minha coruja em paz!
        #speaker:plateia #expr:none #voice:plateia
        <aside>(silêncio rápido na arquibancada, seguido de um "oooown" coletivo e palmas leves)</aside>
        #speaker:soren #expr:feliz #voice:soren
        <aside>(espia por cima do seu ombro e abaixa as asas)</aside> ...Obrigado, Nathália.
        #speaker:soren #expr:feliz #voice:soren
        Confesso que prefiro enfrentar um bando inteiro em voo do que esse público de Verona.
        -> END
    + + [🍅 Jogar um tomate na plateia]
        #speaker:narrador #expr:none
        Você pega um tomate cenográfico da mesa de adereços e devolve direto na direção da primeira fila.
        #speaker:plateia #expr:none #voice:plateia
        EI!! O JOGO VIROU?! <aside>(correria e gargalhada geral na arquibancada)</aside>
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        BRAVO! Primeira vez na história do teatro que o palco devolve os tomates pra plateia!
        #speaker:soren #expr:sem_elmo #voice:soren
        <aside>(abaixa uma asa devagar, boquiaberto)</aside> Pelas garras de Glaux... ainda bem que você tá do meu lado.
        -> END
    + + [🎭 Distrair a plateia]
        #speaker:nathalia #expr:ironica #voice:nathalia
        OLHA ALI NO MEZANINO! O Romeu finalmente achou a escada de madeira!!
        #speaker:plateia #expr:none #voice:plateia
        <aside>(todo mundo vira o pescoço pro outro lado ao mesmo tempo: "CADÊ?!")</aside>
        #speaker:romeu #expr:teatral #voice:romeu
        Hã?! Onde?! Eu ainda tô aqui embaixo!
        #speaker:soren #expr:feliz #voice:soren
        <aside>(abaixa as asas e solta um suspiro aliviado atrás de você)</aside> ...Obrigado pela distração, de verdade.
        -> END
+ [Entrar no teatro e recitar um verso dramático de volta]
    { z5_romeu == 1:
        ~ score_son += 1
    }
    #speaker:julieta #expr:afiada #voice:julieta
    Piedade, ó musa da tragédia! Parem de declamar sobre meus pobres nervos — guardem esses suspiros para o século XVI!
    #speaker:plateia #expr:none #voice:plateia
    <aside>(palmas empolgadas — "CORTA! ESSA VAI PRO BIS!")</aside>
    -> END

=== z5_mercuccio ===
~ talk_mercuccio += 1
{ talk_mercuccio == 1:
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    A Rainha Mab passou de carruagem e deixou confete em vez de pesadelo. Leva esta Máscara de Veludo.
    #item:mascara_mercuccio #speaker:narrador #expr:none
    <gold>Máscara de Veludo</gold> guardada na Mochila (-50% dano nas batalhas).
    + [Elogiar o chapéu emplumado]
        ~ score_son += 1
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Finalmente alguém com olho pra estilo. Por você eu aposento a espada e viro mestre de cerimônias.
        -> END
    + [Cobrar promessa de que ninguém morre no Ato III hoje]
        ~ score_caos += 1
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Palavra de honra. Hoje eu só roubo a cena vivo — e de preferência perto da mesa de doces.
        -> END
- else:
    { talk_mercuccio == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    <wave>Uma praga em ambas as casas... que esquecerem de aplaudir a dona da noite!</wave>
    + [Dar destaque na boca de cena pra ele anunciar o último ato]
        #fx:portrait_bounce #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Senhoras e senhores, corujas e hobbits: abram alas para a dona da noite!
        -> END
    + [Seguir rumo ao grande encerramento]
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Nos vemos lá fora com muita música e festa.
        -> END
}

=== z5_escada ===
~ inspect_escada_count += 1
{ inspect_escada_count == 1:
    #speaker:narrador #expr:none
    Uma escada de madeira perfeitamente estável encostada na sacada. Séculos de tragédia literária resolvidos com logística básica.
    -> END
- else:
    #speaker:narrador #expr:none
    Sinceramente, dava pra ter economizado uns cinco atos inteiros só olhando pro lado.
    -> END
}

=== z5_lagartixa ===
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
Sacada iluminada, hera na parede e zero tragédia! Pose no tripé de Verona!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto salva no Álbum! Cortinas abertas — falta só o grande final!
-> END

=== z5_encontro_sacada ===
{ not verona_rewritten:
    #speaker:julieta #expr:afiada #voice:julieta
    A plateia inteira prende a respiração! Vamos decidir agora, sob estes lampiões, como esta cena termina!
    + [Sugerir reescrever o último ato sem tragédia]
        { z5_encontro_sacada == 1:
            ~ score_son += 2
        }
        ~ balcony_style = "poetic"
        #speaker:plateia #expr:none #voice:plateia
        "ISSO! SEM VENENO HOJE!"
        -> z5_iniciar_batalha
    + [Apontar a escada de madeira logo ao lado]
        { z5_encontro_sacada == 1:
            ~ score_bio += 2
        }
        ~ balcony_style = "pragmatic"
        #speaker:plateia #expr:none #voice:plateia
        <aside>(gargalhada geral e coro de: "SOBE LOGO, ROMEU!")</aside>
        -> z5_iniciar_batalha
    + [Aplaudir de pé e jogar confete dourado]
        { z5_encontro_sacada == 1:
            ~ score_caos += 2
        }
        ~ balcony_style = "chaotic"
        #speaker:plateia #expr:none #voice:plateia
        <aside>(chuva de palmas de pé antes mesmo da última cena começar)</aside>
        -> z5_iniciar_batalha
- else:
    #speaker:julieta #expr:afiada #voice:julieta
    <calm>Finalmente! O destino foi vencido e a saída ao norte está livre para o grande ato final desta noite!</calm>
    -> END
}

=== z5_iniciar_batalha ===
#battle:verona_tragedy
#speaker:mercuccio #expr:sagaz #voice:mercuccio
Final feliz aprovado! O elenco inteiro já está indo se reunir lá fora!
-> END

=== zona6_entrada ===
#zone:zona6 #bgm:pier_jam_pelas_maos #cutscene:cap6_pier_12jan #speaker:narrador #expr:none
Lanternas douradas iluminam o Grande Píer sobre o mar azul bioluminescente.
#speaker:narrador #expr:none
Toda a turma espera ali — incluindo Bruno de moletom vermelho de gato e Molly de olhos amarelos enormes.
#speaker:bruno #expr:emocionado #voice:bruno
Finalmente chegou a aniversariante kkkkkk.
#speaker:bruno #expr:emocionado #voice:bruno
Já tava com medo de tu ter bugado em alguma fase anterior ou perdido interesse por esse joguinho :P
#speaker:molly #expr:curiosa #voice:molly
<wave>Miau~!</wave>
#fx:clear_cutscene
-> END

=== z6_bruno ===
~ talk_bruno += 1
{ not festa_liberada:
    #speaker:bruno #expr:sorrindo #voice:bruno
    Tem um bolo aqui perto te esperando, Nath, é só clicar nele quando tu quiser!
    -> END
- else:
    #speaker:bruno #expr:sorrindo #voice:bruno
    Não sabia o que escolher do meu armário, então vim com moletom de gato e All Star vermelho. Curtiu?
    + [Chegar de fininho e dar susto: "BU!"]
        ~ bruno_scare_count += 1
        { bruno_scare_count == 1:
            #sfx:doom_chord #fx:portrait_jolt #speaker:bruno #expr:susto_pulo #voice:bruno
            <shake>AI! CARAMBA, NATHÁLIA! QUE SUSTO! FAZ ISSO NÃO!</shake>
            -> END
        - else:
            { bruno_scare_count == 2:
                #sfx:metal_clink #speaker:bruno #expr:desconfiado #voice:bruno
                AH?! Vou ficar cardíaco assim! Sorte que até a Molly te entregou olhando pra trás kkkkk.
                -> END
            - else:
                #sfx:menu #speaker:bruno #expr:rindo #voice:bruno
                kkkkkk, não vai funcionar mais — mas respeito a persistência. Bora comer um bolo de pixel? Nunca provei esse sabOUr antes.
                -> END
            }
        }
    + [Fazer ataque de cosquinha!]
        ~ bruno_tickle_count += 1
        { bruno_tickle_count == 1:
            #sfx:quorum_chime #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
            <shake>PARA! HAHAHA!</shake> Isso aí fere a Convenção de Genebra... eu acho!
            -> END
        - else:
            { bruno_tickle_count == 2:
                #sfx:quorum_chime #fx:portrait_jolt #speaker:bruno #expr:rindo #voice:bruno
                EI! kkkkkk! Agora eu recuei meio passo, vai ter que tentar mais rápido que isso!
                -> END
            - else:
                #sfx:menu #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
                SOCORRO! A Molly devia estar me defendendo, mas ela só tá assistindo e rindo de mim kkkkk!
                -> END
            }
        }
    + [Perguntar sobre as madrugadas programando com a Molly]
        #speaker:bruno #expr:rindo #voice:bruno
        A Molly pisou no teclado três vezes e apagou meu código às 3h da manhã...
        #speaker:bruno #expr:sorrindo #voice:bruno
        ...mas valeu cada bug só de imaginar tu rindo disso tudo.
        -> END
    + [Conversar de coração]
        #speaker:bruno #expr:emocionado #voice:bruno
        <calm>Falando sério agora: é muito divertido ser teu amigo, espero poder dar rolês contigo mais vezes.</calm>
        #speaker:bruno #expr:emocionado #voice:bruno
        Que sorte a minha ter a tua amizade! Com tantas referências aleatórias, pude criar esse joguinho e foi bem divertido o processo.
        #speaker:bruno #expr:emocionado #voice:bruno
        Enfim, feliz aniversário, Nathália!
        -> END
    + [Olhar o mar aceso e brindar ao que vem pela frente]
        #speaker:bruno #expr:emocionado #voice:bruno
        <calm>Ainda tem muita ciência da biobio, muito show de rock e muita gente boa, na ficção e na vida real, esperando pra cruzar o teu caminho.</calm>
        + + [Agradecer por todas as aventuras que ainda vêm pela frente]
            #speaker:bruno #expr:sorrindo #voice:bruno
            O melhor ainda tá só começando! Feliz aniversário, Nathália!
            -> END
        + + [Dar um aceno cúmplice pro Bruno]
            #speaker:bruno #expr:sorrindo #voice:bruno
            Agora aproveita a festa no píer, Nath!
            -> END
    + [Reabrir o Cartão de 12 de Janeiro]
        #screen:envelope_3d
        -> END
}

=== z6_molly ===
~ talk_molly += 1
#speaker:narrador #expr:none
Molly encara uma fita dourada com os olhos amarelos enormes, em modo caçadora de elite.
+ [Fazer cafuné no queixo da Molly]
    ~ molly_pets += 1
    { molly_pets == 1:
        #sfx:molly_purr #fx:portrait_bounce #speaker:molly #expr:ronronando #voice:molly
        <wave>Prrrrrrrrrr...</wave>
        #speaker:narrador #expr:none
        Motorzinho ligado no máximo. Ela fecha os olhos e amassa pãozinho na madeira do píer.
        -> END
    - else:
        { molly_pets == 2:
            #sfx:molly_purr #fx:portrait_bounce #speaker:molly #expr:ronronando #voice:molly
            <wave>Mrrr-prrrrr!</wave>
            #speaker:narrador #expr:none
            Ela rola de barriga pra cima bem no meio da festa. É uma armadilha de fofura sem escapatória.
            -> END
        - else:
            #sfx:molly_purr #speaker:molly #expr:ronronando #voice:molly
            <wave>Zzz... prrrrr...</wave>
            #speaker:narrador #expr:none
            Molly se enrola no seu pé como um cachecol preto quentinho. Você oficialmente não pode mais sair do píer.
            -> END
        }
    }
+ [Balançar a fita do presente]
    #sfx:menu #speaker:molly #expr:curiosa #voice:molly
    <shake>MRRROW!</shake>
    #speaker:narrador #expr:none
    Um bote acrobático digno de documentário — seguido de uma pose fingindo que não escorregou.
    -> END
+ [Apresentar Molly ao Soren e ao Rowlet]
    #speaker:soren #expr:solene #voice:soren
    Ela está medindo a minha envergadura com intenções claramente suspeitas. Rowlet, mantenha a formação!
    #speaker:narrador #expr:none
    Rowlet fecha os olhos e finge que é uma almofada redonda.
    -> END

=== z6_bolo_chefe ===
{ not festa_liberada:
    { tried_fight == 0:
        ~ score_bio += 1
    }
    { lotr_riddle_solved:
        ~ score_bio += 1
    }
    { music_vibe == "astra":
        ~ score_bio += 1
    }
    { jacob_wolf_petted:
        ~ score_son += 1
    }
    { music_vibe == "warpaint" or music_vibe == "qeva":
        ~ score_son += 1
    }
    { tried_fight >= 1:
        ~ score_caos += 2
    }
    { seen_exile_fakeout:
        ~ score_caos += 1
    }
    { seen_twilight_fakeout:
        ~ score_caos += 1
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
    <calm>Feliz aniversário, Nathália. Eu e a Molly deixamos esse cartão pra ti.</calm>
    #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrr... miau.</wave>
    ~ festa_liberada = true
    #screen:envelope_3d
    -> END
- else:
    #speaker:bruno #expr:sorrindo #voice:bruno
    Agora a festa é toda tua, amiga! Tem 7 presentes no píer pra ti abrir.
    #speaker:bruno #expr:sorrindo #voice:bruno
    Ah, as bandas e outros personagens também estão por aí pra tu interagir se quiser.
    -> END
}

=== z6_crossover_twilight ===
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Então você é o rapaz de 2008. Saiba que o meu alaúde chegou em 2003!
#speaker:edward #expr:treaty #voice:edward
Justo. E, sendo sincero, o seu solo de alaúde combinou melhor com a neblina do que o meu piano.
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
...Hmm. Um vampiro educado. Retiro metade das minhas ameaças poéticas.
+ [Sugerir um dueto improvável de alaúde e piano]
    #fx:portrait_bounce #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Hmm... alaúde medieval com piano melancólico? Pela aniversariante, eu topo o ensaio!
    -> END
+ [Rir da paz selada no píer]
    #speaker:edward #expr:treaty #voice:edward
    Quem diria que um aniversário resolveria uma disputa literária de anos.
    -> END

=== z6_crossover_mentores ===
#speaker:charlie #expr:pai #voice:charlie
Uma coruja com cicatriz de guerra que encara qualquer tempestade e respeita uma boa térmica. Finalmente alguém sensato.
#speaker:ezylryb #expr:sabio #voice:ezylryb
E um sujeito de bigode respeitável que sabe se preparar pro temporal. Nossa menina deu um show hoje, não deu?
+ [Dar um abraço duplo nos dois mentores]
    #fx:portrait_bounce #speaker:charlie #expr:pai #voice:charlie
    Opa! Feliz aniversário, garota. Se precisar de reforço ou de algo quente da térmica, é só chamar.
    -> END
+ [Perguntar o que o Ezylryb achou do cheiro da térmica do Charlie]
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Forte o bastante pra acordar um bando inteiro na neblina. Não troco meu chá de ervas do Grande Carvalho, mas esse cheiro tem caráter.
    -> END

=== z6_crossover_lotr ===
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
Fogos de dragão refletindo num mar aceso por bactérias! Nem em Valinor vimos isso!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
Ô mestre anão, prova esse chimarrão enquanto o palco esquenta!
#speaker:gimli #expr:anao #voice:gimli
Pelas barbas de Durin! Erva amarga fervendo numa cabaça?! Isso tem fibra de montanha! Me passa a próxima cuia!
+ [Servir mais uma rodada de chimarrão pro Gimli]
    #fx:portrait_bounce #speaker:gimli #expr:anao #voice:gimli
    HÁ! Mais quente que forja de Moria! O povo de Porto Alegre tem a minha aprovação!
    -> END
+ [Pedir pro Gandalf acender mais faíscas pro show]
    #sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
    Com prazer! Que a música e as luzes não acabem tão cedo!
    -> END

=== z6_frodo_sam_bichinhos ===
#speaker:sam #expr:leal #voice:sam
Olha esse passarinho redondo de gravata verde! Será que ele gosta de batata cozida?
#speaker:frodo #expr:bolseiro #voice:frodo
E aquela gata preta já tomou posse de todas as caixas. Nem o Smaug protegia um tesouro com tanta convicção!
#speaker:aragorn #expr:passolargo #voice:aragorn
Com corujas guerreiras, um lobo gigante e aquela gata de guarda, nunca vi comitiva mais bem protegida.
+ [Apresentar o Rowlet oficial da equipe pro Sam]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Hoo-hoo!
    #speaker:sam #expr:leal #voice:sam
    Ele girou a cabeça todinha! A senhorita tem os melhores companheiros de viagem!
    -> END
+ [Brindar à nova Comitiva do Píer]
    #speaker:frodo #expr:bolseiro #voice:frodo
    Por todas as estradas — e pelas festas com bolo de verdade no final.
    -> END

=== z6_bella_jacob ===
{ jacob_wolf_petted:
    #speaker:jacob #expr:lobo #voice:jacob
    Au! Até aqui no píer eu sou o lobo oficial da festa da Nathália!
- else:
    #speaker:jacob #expr:fogueira #voice:jacob
    Viu só? A maré acesa da Nathália ganhou fácil de qualquer pele cintilando no sol!
}
#speaker:bella #expr:ironica #voice:bella
Disso ninguém duvida. Aproveita muito seus presentes, Nathália!
+ [Fazer um cafuné rápido no Jacob ou dar um toque de mão na Bella]
    #fx:portrait_bounce #speaker:bella #expr:ironica #voice:bella
    Hoje é zero drama, cem por cento festa boa. Feliz aniversário, Nathália!
    -> END
+ [Convidar os dois pra pista de dança do píer]
    #speaker:jacob #expr:fogueira #voice:jacob
    Só me diz qual música da Astra ou da Warpaint que tu vai puxar lá no palco!
    -> END

=== z6_verona_alice ===
#speaker:alice #expr:visao #voice:alice
Julieta, esse vestido Belle Époque é um escândalo! Deixa eu montar seu guarda-roupa pro verão!
#speaker:julieta #expr:afiada #voice:julieta
Só se você prometer não prever nenhum casamento em três dias! Um brinde à Nathália!
#speaker:mercuccio #expr:sagaz #voice:mercuccio
À ciência, à música alta e a um Ato V onde todo mundo sai vivo e com bolo!
+ [Levantar o copo pro Ato V com bolo e zero tragédia]
    #fx:portrait_bounce #speaker:julieta #expr:afiada #voice:julieta
    Um brinde! E que todos os seus próximos capítulos sejam assim: cheios de vida e amigos!
    -> END
+ [Perguntar onde foi parar o Romeu]
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    Provavelmente tentando descobrir como funciona a escada de madeira até o palco!
    -> END

=== z6_bichinhos ===
#speaker:rowlet #expr:fofo #voice:rowlet
Roow!
#speaker:pikachu #expr:faisca #voice:pikachu
Pika-chuuu!
#speaker:narrador #expr:none
Rowlet, Pikachu e Eevee estão dividindo pedacinhos de fruta na ponta do píer — o time oficial do 12/01.
+ [Distribuir carinho em grupo nos três]
    #sfx:quorum_chime #fx:portrait_bounce #speaker:eevee #expr:fofo #voice:eevee
    Vee-vee!
    #speaker:narrador #expr:none
    Rowlet boceja redondo, Pikachu solta faíscas alegres e Eevee abana a cauda em uníssono.
    -> END
+ [Dar uma Baga da Restinga extra pra equipe]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Hoo-hoo!
    #speaker:narrador #expr:none
    Eles aceitam a fruta com a maior cerimônia de guardiões da praia.
    -> END

=== z6_palco_encore ===
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
Palco Encore aberto! Qual das 6 músicas você quer mandar agora?
+ [Astra Centauri — "Garrafa de Klein"]
    ~ pending_stage_song = "astra"
    -> z6_escolher_modo
+ [Astra Centauri — "Pelas Minhas Mãos"]
    ~ pending_stage_song = "pelas_maos"
    -> z6_escolher_modo
+ [QEVA? — "Anjo Azul"]
    ~ pending_stage_song = "qeva_anjo"
    -> z6_escolher_modo
+ [QEVA? — "O Tempo nas Minhas Mãos"]
    ~ pending_stage_song = "qeva_tempo"
    -> z6_escolher_modo
+ [Warpaint — "Common Blue"]
    ~ pending_stage_song = "warpaint_common"
    -> z6_escolher_modo
+ [Warpaint — "Undertow"]
    ~ pending_stage_song = "warpaint_undertow"
    -> z6_escolher_modo
+ [Só curtir o show]
    -> END

=== z6_escolher_modo ===
#speaker:caetano_astra #expr:poa #voice:caetano_astra
Bora lá! Você quer tocar com a banda ou só dançar no píer?
+ [🎸 Tocar junto da banda]
    ~ last_stage_mode = "play"
    -> z6_executar_play
+ [💃 Só dançar]
    ~ last_stage_mode = "dance"
    -> z6_executar_dance
+ [Voltar ao píer]
    -> END

=== z6_executar_play ===
{ pending_stage_song == "astra":
    #minigame:guitar_astra
}
{ pending_stage_song == "pelas_maos":
    #minigame:guitar_pelas_maos
}
{ pending_stage_song == "qeva_anjo":
    #minigame:guitar_qeva_anjo
}
{ pending_stage_song == "qeva_tempo":
    #minigame:guitar_qeva_tempo
}
{ pending_stage_song == "warpaint_common":
    #minigame:guitar_warpaint_common
}
{ pending_stage_song == "warpaint_undertow":
    #minigame:guitar_warpaint_undertow
}
-> END

=== z6_executar_dance ===
{ pending_stage_song == "astra":
    #minigame:dance_astra
}
{ pending_stage_song == "pelas_maos":
    #minigame:dance_pelas_maos
}
{ pending_stage_song == "qeva_anjo":
    #minigame:dance_qeva_anjo
}
{ pending_stage_song == "qeva_tempo":
    #minigame:dance_qeva_tempo
}
{ pending_stage_song == "warpaint_common":
    #minigame:dance_warpaint_common
}
{ pending_stage_song == "warpaint_undertow":
    #minigame:dance_warpaint_undertow
}
-> END

=== z6_qeva_pier ===
#speaker:milena_qeva #expr:qeva #voice:milena_qeva
Olha o brilho azul do mar batendo no píer enquanto o som ecoa na madeira.
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Tocar no píer com essa vista iluminada é outro nível, Nathália.
#speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
Se quiser repetir <cyan>O Tempo nas Minhas Mãos</cyan> no palco Encore, a gente manda.
+ [Pedir um bis de Anjo Azul no píer]
    #fx:portrait_bounce #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    Só escolher lá no console que a gente puxa agora.
    -> END
+ [Agradecer pelo show da QEVA?]
    #speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
    Feliz aniversário, Nathália! Que nunca falte som bom por perto.
    -> END

=== z6_bandas_pier ===
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Cidade Baixa e Los Angeles tocando sobre o mar aceso. Nada mal pra uma noite de aniversário.
#speaker:caetano_astra #expr:poa #voice:caetano_astra
<gold>"Amanhã é quarta-feira, minha bacana!"</gold> E tem chimarrão pra todo mundo aqui!
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
A gente segura o som até o último presente ser aberto.
+ [Mandar um "Toca mais uma!" pro palco]
    #fx:portrait_bounce #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    O console do Encore já tá liberado só esperando você escolher a próxima.
    -> END
+ [Brindar o encontro de POA com Los Angeles]
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    Melhor festival particular do mundo. Feliz aniversário, Nathália.
    -> END

=== z6_lagartixa ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Última tomada da noite no tripé do píer! Corujas, banda, hobbits e uma gata preta no mesmo enquadramento — todo mundo sorrindo!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Álbum fechado com chave de ouro! Parabéns, Nathália — aproveita o resto da festa!
-> END

=== festa_presente_1 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_1 #speaker:narrador #expr:none
<gold>Presente #1</gold> — Frasco Eterno de Mar Brilhante.
Para lembrar que, mesmo no escuro, boa companhia faz a costa inteira acender em azul.
-> END

=== festa_presente_2 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_2 #speaker:narrador #expr:none
<gold>Presente #2</gold> — Miniatura da Insígnia do Grande Carvalho + bilhete rabiscado pelo Ezylryb: "Sinta a moela, garota."
-> END

=== festa_presente_3 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_3 #speaker:narrador #expr:none
<gold>Presente #3</gold> — Salvo-conduto oficial de La Push assinado pelo Jacob + uma gravatinha de folha reserva do Rowlet.
-> END

=== festa_presente_4 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_4 #speaker:narrador #expr:none
<gold>Presente #4</gold> — Vinil duplo impossível: Astra Centauri, QEVA? e Warpaint na mesma prensagem especial 12/01.
-> END

=== festa_presente_5 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_5 #speaker:narrador #expr:none
<gold>Presente #5</gold> — Romeu & Julieta (Edição Aniversário), com o Ato V riscado e uma escada de madeira na margem.
-> END

=== festa_presente_6 ===
~ gifts_opened += 1
#sfx:molly_purr #keepsake:gift_6 #speaker:narrador #expr:none
<gold>Presente #6</gold> — Broche dos olhos amarelos da Molly + vale-abraço infinito do Bruno. (A Molly já pegou a tampa.)
-> END

=== festa_presente_7 ===
~ gifts_opened += 1
#sfx:firework_pop #keepsake:gift_7 #speaker:narrador #expr:none
<gold>Presente #7</gold> — Chave de Mithril com a luz de Eärendil e uma faísca segura dos fogos de dragão do Gandalf.
-> END
