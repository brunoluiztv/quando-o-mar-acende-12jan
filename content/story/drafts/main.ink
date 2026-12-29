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
Espere! Primeiro acenda o Frasco do Mar Brilhante na Mesa de Praia e fale comigo!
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
            Um frasco vazio espera sobre a madeira. Talvez valha ler a <gold>carta na canga</gold> antes de misturar reagentes desconhecidos.
        - else:
            Ainda faltam amostras. Três Pokémon na restinga parecem estar guardando exatamente o que a carta pediu.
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
    Postura de combate aprovada! Só falta forjar um elmo do tamanho de uma azeitona.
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
    + [Perguntar se pode fazer um cafuné rápido sob o elmo]
        ~ score_son += 1
        #speaker:soren #expr:sem_elmo #voice:soren
        O quê?! Sou um Guardião de Ga'Hoole, não uma almofada de penas!
        ...Tá, só no topo da cabeça. E não conte pro Ezylryb.
        -> END
    + [Elogiar o acabamento do elmo do Grande Carvalho]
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
    Uma bem azul, parada bem em cima de um píer cheio de gente tentando não estragar a surpresa.
    -> END

=== z1_lagartixa ===
~ camera_unlocked = true
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
CORTA! Sou a diretora da <gold>Lagartixa Filmes</gold>! Esse tripé aqui é seu Ponto de Foto!
Segura a luz dourada das 17h! Fica paradinha que essa praia vai pra tela grande!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto salva no Álbum da Pokédex! Nos vemos no próximo tripé da viagem!
-> END

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts == 1:
    #sfx:menu #speaker:narrador #expr:none
    A água morna bate nos tornozelos. Férias são ótimas, mas tem um píer inteiro esperando lá em cima.
    -> END
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        ~ easter_eggs_found += 1
        #sfx:doom_chord #speaker:narrador #expr:none
        <gold>FINAL SECRETO #1 — Fuga em Mar Aberto.</gold>
        Você decide abandonar o bolo, o roteiro e a missão para nadar até o horizonte.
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
Vocês sobem ao <gold>Penhasco de Ga'Hoole</gold>. O vento atlântico sopra forte nos pinheiros.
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
<gold>Ponto de Memória — Penhasco de Ga'Hoole</gold>.
As estrelas refletem nas asas das corujas. HP restaurado.
-> END

=== z2_ezylryb ===
~ talk_ezylryb += 1
{ talk_ezylryb == 1:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Hmph. Esperava um herói de capa limpa e penas penteadas? A vida real deixa cicatriz e garra faltando.
    Sou Lyze de Kiel — ou só Ezylryb, se não quiser formalidade. Toma esta Insígnia do Grande Carvalho.
    #item:insignia_gahoole #speaker:narrador #expr:none
    <gold>Insígnia de Ga'Hoole</gold> guardada na Mochila (-50% dano nas batalhas).
    + [Confiar na moela: sentir o vento antes de calcular.]
        ~ score_son += 1
        ~ gahoole_stance = "instinto"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Ha! <calm>Escute a moela, garota</calm> — e pare de pedir permissão pro temporal pra voar!
        Agora vai acalmar o Twilight ali na pedra. Ele descobriu um filme de 2008 e não cala o bico faz duas horas.
        -> END
    + [Unir os dois: intuição na moela e dado no caderno.]
        ~ score_bio += 1
        ~ gahoole_stance = "equilibrio"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Esperta. Ler a corrente com a cabeça e segurar a rajada com a moela. Digna do Grande Carvalho!
        Agora vai acalmar o Twilight ali na pedra. Ele descobriu um filme de 2008 e não cala o bico faz duas horas.
        -> END
    + [Perguntar se ele ainda guarda rancor do Bico de Metal.]
        ~ score_caos += 1
        ~ gahoole_stance = "rancor"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Perdi uma garra na Batalha das Garras de Gelo! Se aquele lata-velha aparecer no voo, dê a investida no capacete!
        Agora vai acalmar o Twilight ali na pedra. Ele descobriu um filme de 2008 e não cala o bico faz duas horas.
        -> END
- else:
    { talk_ezylryb == 2:
        ~ easter_eggs_found += 1
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Perdi uma garra e ganhei esse olho torto na guerra, mas nunca perdi a coragem de voar no temporal!
        -> END
    - else:
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        O Twilight ali na pedra está resmungando sobre um filme de 2008. Vai acalmar o bardo!
        -> END
    }
}

=== z2_gylfie_luneta ===
#speaker:gylfie #expr:estrelas #voice:gylfie
Dá pra ver a neblina de La Push pela luneta! Leva minha Pena das Estrelas pra dar sorte.
#item:pena_estrelas #speaker:narrador #expr:none
<cyan>Pena das Estrelas</cyan> guardada na Mochila (ataque astral nas batalhas).
+ [Olhar a enseada pela luneta]
    { z2_gylfie_luneta == 1:
        ~ score_bio += 1
    }
    #speaker:narrador #expr:none
    A água lá embaixo está no breu total — pontos azuis isolados demais para acenderem sozinhos.
    -> END
+ [Perguntar o que mais aparece no horizonte]
    { z2_gylfie_luneta == 1:
        ~ score_son += 1
    }
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Neblina suspeita, luzes da Cidade Baixa, folhas douradas, uma sacada dramática e um píer inteiro!
    -> END

=== z2_twilight_owl ===
{ not twilight_owl_befriended:
    #sfx:owl_hoot #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Um ultraje! Um escândalo literário! Eu sou Twilight, formado com honras na Escola da Vida!
    Estreei em 2003 com meu alaúde e minhas garras — dois anos antes daquele livro e CINCO antes de qualquer vampiro brilhar!
    + [Fazer justiça cronológica: "2003 veio bem antes de 2008, mestre!"]
        ~ score_bio += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Exato! Trouxe poesia de guerra muito antes de qualquer filtro azul-esverdeado existir!
        -> z2_twilight_duelo
    + [Zoar rindo: "Um corujão gigante com alaúde vence fácil um vampiro de ensino médio!"]
        ~ score_caos += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Hmph! Convenhamos que penas de guerra impõem muito mais respeito que purpurina!
        -> z2_twilight_duelo
    + [Pedir pra ouvir uma balada do Grande Carvalho]
        ~ score_son += 1
        #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
        Finalmente alguém de bom gosto! Mostre seu ritmo na arena então!
        -> z2_twilight_duelo
- else:
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Quando chegarmos ao píer, quero ter uma conversinha civilizada com aquele tal de Edward!
    -> END
}

=== z2_twilight_duelo ===
#battle:twilight_owl
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Bravo! Você tem ouvido fino e alma de guardiã! A rampa de voo ao norte está aberta!
-> END

=== z2_lagartixa ===
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
Ventania perfeita no penhasco! Deixa eu enquadrar você com as corujas aqui no tripé!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto registrada! Agora vai lá pra rampa que o céu tá chamando!
-> END

=== z2_rampa_voo ===
#speaker:soren #expr:feliz #voice:soren
Asas abertas, Nathália! Vamos atravessar as correntes térmicas até La Push!
Fique pronta para usar a Investida se o Bico de Metal tentar emboscar a gente no ar!
#speaker:narrador #expr:none #minigame:owl_flight
Soren abre as asas sobre o mar agitado.
-> zona3_entrada

=== zona3_entrada ===
#zone:zona3 #bgm:la_push_lullaby_rain #cutscene:cap3_lapush_bioluminescencia #speaker:narrador #expr:none
Vocês pousam na praia de pedras cinzas de <gold>La Push</gold>. A neblina espessa pinta tudo num filtro azul-esverdeado de 2008.
Alguém realmente fincou a placa da Linha do Tratado na areia.
#fx:clear_cutscene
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
    Mas vim desejar feliz aniversário. E aquele corujão de 2003 ficou me encarando com cara de processo o trajeto inteiro.
    -> END
- else:
    { jacob_wolf_petted:
        #speaker:edward #expr:treaty #voice:edward
        Sério mesmo que você ficou apertando as orelhas daquele cachorro gigante bem na minha frente?
        É a pele de um assassino, Nathália, mas hoje vou ficar na sombra pra não competir com o brilho do seu mar.
        -> END
    - else:
        #speaker:edward #expr:treaty #voice:edward
        A propósito, a Bella gostou muito do seu humor. Aproveita o passeio!
        -> END
    }
}

=== z3_alice ===
#speaker:alice #expr:visao #voice:alice
Eu já vi sete caixas de presente, um bolo, o look perfeito e o mar acendendo em azul... ops! Dei spoiler da festa de novo.
Relaxa, faz parte do meu charme! E o Jacob assinou um salvo-conduto pra todo mundo ir ao píer!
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
    Onde você esteve, loca?! A fogueira tá acesa te esperando! Leva esse amuleto com você.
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
    + [Conferir se o salvo-conduto do píer está regularizado]
        { talk_jacob == 1:
            ~ score_bio += 1
        }
        #speaker:jacob #expr:fogueira #voice:jacob
        Tudo assinado e carimbado. Até o Edward jurou se comportar perto do bolo.
        -> END
- else:
    #speaker:jacob #expr:lobo #voice:jacob
    <wave>Woooof!</wave> (O lobo balança o rabo na areia, feliz com o carinho extra.)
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
Enquadramento impecável! Essa vai direto pro seu Álbum na Pokédex!
-> END

=== z3_garrafa_klein ===
#sfx:quorum_chime #speaker:narrador #expr:none
Uma <cyan>Garrafa de Klein</cyan> de vidro marinho — superfície sem dentro nem fora, sem fronteira.
#speaker:soren #expr:sem_elmo #voice:soren
Não entendi nada de geometria, mas tem uma banda de Porto Alegre tocando exatamente esse nome logo ali adiante!
-> END

=== z3_mare_apagada ===
{ not bioprocess_solve:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Olha a enseada no breu. Pontinhos azuis perdidos na água, fracos demais pra acender sozinhos.
    #speaker:narrador #expr:none
    Quorum sensing em ação: essas bactérias marinhas não têm defeito algum.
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
#speaker:narrador #expr:none
O vitral triangular rosa e ciano projeta uma <cyan>Garrafa de Klein</cyan> luminosa no ar.
-> END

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
    + [Elogiar o vitral montado no meio da Cidade Baixa]
        ~ score_son += 1
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Noite histórica na Lima e Silva merece palco à altura! Leva essa palheta de lembrança.
        #item:palheta_jaguar #speaker:narrador #expr:none
        <gold>Palheta & Vinil Indie</gold> guardada na Mochila (acorde nas batalhas).
        -> END
    + [Perguntar como uma Garrafa de Klein virou música em Ré Menor]
        ~ score_bio += 1
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Porque som bom dá a volta inteira sem borda — sai do palco, bate no tijolo e volta direto pro peito!
        #item:palheta_jaguar #speaker:narrador #expr:none
        <gold>Palheta & Vinil Indie</gold> guardada na Mochila (acorde nas batalhas).
        -> END
- else:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    O console ali no palco já está ligado com todas as seis faixas. Escolhe lá!
    -> END
}

=== z4_isabela ===
#speaker:isabela_astra #expr:poa #voice:isabela_astra
O que foi não volta, mas hoje a noite inteira brilha pelas nossas mãos! Feliz aniversário, Nathália!
Com esse vitral rosa e ciano e o mar aceso lá fora, só falta você escolher a primeira faixa no console!
-> END

=== z4_caetano ===
~ caetano_met = true
#speaker:caetano_astra #expr:poa #voice:caetano_astra
E aí, Nathália! Equilibrando o baixo num ombro e a cuia no outro — logística gaúcha de palco!
<gold>"Amanhã é quarta-feira, minha bacana!"</gold> Feliz aniversário!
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
Oi, Nathália! Feliz aniversário! Que alegria dividir esse palco impossível com Astra Centauri e Warpaint hoje!
+ [Dizer que ama Anjo Azul e O Tempo nas Minhas Mãos]
    { z4_milena == 1:
        ~ score_son += 1
    }
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    <wave>As duas estão no console esperando você — tocando junto ou se jogando na pista!</wave>
    -> END
+ [Comentar que esse line-up parece um sonho febril do bem]
    { z4_milena == 1:
        ~ score_caos += 1
    }
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    Total! E preparamos <cyan>Anjo Azul</cyan> com um carinho especial pra iluminar essa noite!
    -> END

=== z4_conrad ===
~ qeva_met = true
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Bateria afinada e baquetas na mão — só esperando você dar o sinal pra puxar <cyan>O Tempo nas Minhas Mãos</cyan>!
-> END

=== z4_vitor ===
~ qeva_met = true
#speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
Grave plugado e groove na agulha! Com essa cozinha segurando a base, até quem jura que não dança vai se render hoje.
-> END

=== z4_emily ===
~ talk_emily += 1
{ talk_emily == 1:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    A umidade de Porto Alegre tentou brigar com o meu delay, mas já domamos a guitarra. Pronta pra <cyan>Common Blue</cyan>?
    <wave>Luz baixa, reverb longo e zero pressa — do jeito que uma noite boa pede.</wave>
    #item:palheta_jaguar #speaker:narrador #expr:none
    <gold>Palheta & Vinil Indie</gold> guardada na Mochila.
    -> END
- else:
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    As duas faixas — <cyan>Common Blue</cyan> e <cyan>Undertow</cyan> — já estão prontas no console!
    -> END
}

=== z4_jennylee ===
~ talk_jenny += 1
{ talk_jenny == 1:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    <wave>Se existe uma coisa que atravessa de Los Angeles até a Cidade Baixa, é uma linha de baixo hipnótica.</wave>
    + [Dizer que o baixo de Undertow mora na sua cabeça]
        ~ score_son += 1
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Melhor elogio possível! Sobe lá e segura o groove com a gente!
        -> END
    + [Perguntar o segredo desse timbre hipnótico ao vivo]
        ~ score_bio += 1
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Não ter medo do silêncio entre uma nota e outra. O espaço faz o baixo respirar.
        -> END
- else:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    O baixo já está no ponto. Só falta você escolher a música lá no console!
    -> END
}

=== z4_theresa ===
#speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
Nunca imaginei tocar num beco com chimarrão no camarim e vitral neon... melhor show do ano!
-> END

=== z4_stella ===
#speaker:warpaint_stella #expr:stella #voice:warpaint_stella
Pratos no lugar, tempo contado. Pode subir sem medo de perder o compasso — eu seguro a casa pra você!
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
Show absurdo! O portão norte pra Terra-média já está iluminado pra você!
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
Que energia na pista! O portão norte pra Terra-média já está aberto!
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
Ainda não, viajante! Reúna a Sociedade e acenda os fogos de dragão comigo antes de seguir!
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
    Ele chega exatamente quando pretende chegar — e jamais perderia um aniversário com boa música!
    #speaker:gandalf #expr:fogos #voice:gandalf
    Tudo o que temos de decidir é o que fazer com o tempo que nos é dado.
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
    O portão norte para Verona já brilha com meus fogos! Nos vemos no Píer, amiga!
    -> END
}

=== z_lotr_gandalf_batalha ===
#speaker:gandalf #expr:fogos #voice:gandalf
Excelente escolha! Mostre à Sociedade a alegria de hoje no círculo de fogos!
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
    Uma mordidinha sustenta um homem crescido! ...Mas o Pippin já comeu quatro, então escondi o bolo lá no píer.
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
    Machado garante fatias honestas! Mas o organizador lá do píer confiscou minhas armas e me deu uma espátula de plástico.
    -> END

=== z_lotr_legolas ===
{ not z_lotr_legolas_gimli:
    -> z_lotr_legolas_gimli
- else:
    #speaker:legolas #expr:elfo #voice:legolas
    Um vento doce sopra do norte... meus olhos élficos dizem que já estão levando os salgadinhos para o Píer!
    -> END
}

=== z_lotr_gimli ===
{ not z_lotr_legolas_gimli:
    -> z_lotr_legolas_gimli
- else:
    #speaker:gimli #expr:anao #voice:gimli
    Um anão nunca recusa boa festa! Pode contar com o meu machado — e principalmente com o meu garfo!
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
Luz dourada de Mallorn e chapéu de mago! Enquadramento digno de trilogia estendida!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Pronto! Foto da Terra-média guardada no seu Álbum!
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
Vem pro centro da sacada ajudar a reescrever esse Ato V antes de ir pro píer!
-> END

=== z5_save_point ===
#sfx:save_12jan #speaker:narrador #expr:none
<gold>Ponto de Memória — Pátio de Verona</gold>.
O som do alaúde ecoa nas pedras antigas. HP restaurado.
-> END

=== z5_julieta ===
~ talk_julieta += 1
{ talk_julieta == 1:
    #speaker:julieta #expr:afiada #voice:julieta
    Se o Romeu começar a jurar pela lua inconstante hoje, eu corto o texto na hora! Toma minha Caneta de Final Feliz.
    #item:caneta_verona #speaker:narrador #expr:none
    <gold>Caneta de Final Feliz</gold> guardada na Mochila.
    + [Aplaudir o senso prático dela contra discursos lunares]
        ~ score_bio += 1
        #speaker:julieta #expr:afiada #voice:julieta
        Obrigada! Em quatro dias de peça ninguém parou pra pensar numa solução mais simples!
        -> END
    + [Oferecer confete dourado pra cancelar o Ato V inteiro]
        ~ score_caos += 1
        #speaker:julieta #expr:afiada #voice:julieta
        Fechado! Avisei o Frei Lourenço: hoje o recado vai por mensagem instantânea, sem mensageiro em quarentena!
        -> END
- else:
    #speaker:julieta #expr:afiada #voice:julieta
    O pessoal do píer já está esperando. Vamos fechar essa cena com chave de ouro!
    -> END
}

=== z5_romeu ===
#speaker:romeu #expr:teatral #voice:romeu
Mas ó! Que luz irrompe daquela janela? Como alcançarei tamanha sacada sem asas de poesia?!
+ [Apontar em silêncio para a escada de 3 degraus encostada no joelho dele]
    { z5_romeu == 1:
        ~ score_bio += 1
    }
    #speaker:romeu #expr:teatral #voice:romeu
    Oh... céus. Ontem eu sofria pela Rosalina, hoje tô apaixonado de novo, minha visão periférica tá péssima!
    -> END
+ [Sugerir pedir carona pro Soren]
    { z5_romeu == 1:
        ~ score_caos += 1
    }
    #speaker:soren #expr:solene #voice:soren
    Nem olhe pra mim! Tenho garras forjadas em fogo de vulcão, não faço Uber renascentista!
    -> END
+ [Entrar no teatro e recitar um verso dramático de volta]
    { z5_romeu == 1:
        ~ score_son += 1
    }
    #speaker:julieta #expr:afiada #voice:julieta
    Vocês dois, por favor! Hoje é aniversário — guardem o drama pro século XVI!
    -> END

=== z5_mercuccio ===
~ talk_mercuccio += 1
{ talk_mercuccio == 1:
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    A Rainha Mab passou de carruagem e deixou confete em vez de pesadelo! Leva esta Máscara de Veludo.
    #item:mascara_mercuccio #speaker:narrador #expr:none
    <gold>Máscara de Veludo</gold> guardada na Mochila (-50% dano nas batalhas).
    + [Elogiar o chapéu emplumado]
        ~ score_son += 1
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Finalmente alguém com olho pra estilo! Por você eu aposento a espada e viro comediante da corte!
        -> END
    + [Cobrar promessa de que ninguém morre no Ato III hoje]
        ~ score_caos += 1
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Palavra de honra! Hoje eu só roubo a cena vivo, com microfone e pedaço de bolo!
        -> END
- else:
    { talk_mercuccio == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    <wave>Uma praga em ambas as casas... que esquecerem de levar guardanapo pro píer!</wave>
    -> END
}

=== z5_escada ===
#speaker:narrador #expr:none
Uma escada de madeira perfeitamente estável de três degraus. Séculos de tragédia literária resolvidos com logística básica.
-> END

=== z5_lagartixa ===
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
Sacada iluminada, hera na parede e zero tragédia! Pose no tripé de Verona!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto salva no Álbum! Falta só o Grande Píer!
-> END

=== z5_encontro_sacada ===
{ not verona_rewritten:
    #speaker:julieta #expr:afiada #voice:julieta
    Vamos decidir agora como essa cena termina na frente da plateia!
    + [Sugerir reescrever o último ato sem tragédia]
        { z5_encontro_sacada == 1:
            ~ score_son += 2
        }
        ~ balcony_style = "poetic"
        -> z5_iniciar_batalha
    + [Apontar a escada de 3 degraus logo ao lado]
        { z5_encontro_sacada == 1:
            ~ score_bio += 2
        }
        ~ balcony_style = "pragmatic"
        -> z5_iniciar_batalha
    + [Aplaudir de pé e jogar confete dourado]
        { z5_encontro_sacada == 1:
            ~ score_caos += 2
        }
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
Lanternas douradas iluminam o Grande Píer sobre o mar azul bioluminescente.
Toda a turma espera ali — incluindo Bruno de moletom vermelho de gato e Molly de olhos amarelos enormes.
#speaker:bruno #expr:emocionado #voice:bruno
Finalmente chegou a aniversariante kkkkkk.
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
        #sfx:quorum_chime #fx:portrait_bounce #speaker:bruno #expr:rindo #voice:bruno
        <shake>PARA! HAHAHA!</shake> Isso aí fere a Convenção de Genebra... eu acho!
        -> END
    + [Perguntar sobre as madrugadas programando com a Molly]
        #speaker:bruno #expr:rindo #voice:bruno
        A Molly pisou no teclado três vezes e apagou código meu às 3h da manhã...
        #speaker:bruno #expr:sorrindo #voice:bruno
        ...mas valeu cada bug só de imaginar tu rindo disso tudo.
        -> END
    + [Conversar de coração]
        #speaker:bruno #expr:emocionado #voice:bruno
        <calm>Falando sério agora: é muito divertido ser teu amigo, espero poder dar rolês contigo mais vezes.</calm>
        Que sorte a minha ter a tua amizade! Com tantas referências aleatórias, pude criar esse joguinho e foi bem divertido o processo.
        Enfim, feliz aniversário, Nathália!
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
    #sfx:molly_purr #speaker:molly #expr:ronronando #voice:molly
    <wave>Prrrrrrrrrr...</wave>
    #speaker:narrador #expr:none
    Motorzinho ligado no máximo. Ela fecha os olhos e amassa pãozinho na madeira do píer.
    -> END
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
-> END

=== z6_crossover_mentores ===
#speaker:charlie #expr:pai #voice:charlie
Uma coruja com cicatriz de guerra que gosta de café preto forte e odeia drama. Finalmente alguém sensato.
#speaker:ezylryb #expr:sabio #voice:ezylryb
Um humano de bigode respeitável que carrega térmica pro temporal. Nossa menina deu um show hoje, não deu?
-> END

=== z6_crossover_lotr ===
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
Fogos de dragão refletindo num mar aceso por bactérias! Nem em Valinor vimos isso!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
Ô mestre anão, prova esse chimarrão enquanto o palco esquenta!
#speaker:gimli #expr:anao #voice:gimli
Pelas barbas de Durin! Erva amarga fervendo numa cabaça?! Isso tem fibra de montanha! Me passa a próxima cuia!
-> END

=== z6_frodo_sam_bichinhos ===
#speaker:sam #expr:leal #voice:sam
Olha esse passarinho redondo de gravata verde! Será que ele gosta de batata cozida?
#speaker:frodo #expr:bolseiro #voice:frodo
E aquela gata preta já tomou posse de todas as caixas. Nem o Smaug protegia um tesouro com tanta convicção!
#speaker:aragorn #expr:passolargo #voice:aragorn
Com corujas guerreiras, um lobo gigante e aquela gata de guarda, nunca vi comitiva mais bem protegida.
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
-> END

=== z6_verona_alice ===
#speaker:alice #expr:visao #voice:alice
Julieta, esse vestido Belle Époque é um escândalo! Deixa eu montar seu guarda-roupa pro verão!
#speaker:julieta #expr:afiada #voice:julieta
Só se você prometer não prever nenhum casamento em três dias! Um brinde à Nathália!
#speaker:mercuccio #expr:sagaz #voice:mercuccio
À ciência, à música alta e a um Ato V onde todo mundo sai vivo e com bolo!
-> END

=== z6_bichinhos ===
#speaker:rowlet #expr:fofo #voice:rowlet
Roow!
#speaker:pikachu #expr:faisca #voice:pikachu
Pika-chuuu!
#speaker:narrador #expr:none
Rowlet, Pikachu e Eevee estão dividindo pedacinhos de fruta na ponta do píer — o time oficial do 12/01.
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
Olha o brilho azul do mar batendo no píer enquanto a guitarra ecoa na madeira!
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Bateria no píer com essa vista toda iluminada é outro nível, Nathália!
#speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
Se quiser repetir <cyan>O Tempo nas Minhas Mãos</cyan> no baixo, o palco Encore é seu!
-> END

=== z6_bandas_pier ===
#speaker:warpaint_emily #expr:emily #voice:warpaint_emily
Cidade Baixa e Los Angeles tocando sobre o mar aceso! Olha essa vista do píer!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
<gold>"Amanhã é quarta-feira, minha bacana!"</gold> E tem chimarrão pra todo mundo aqui!
#speaker:alvaro_astra #expr:poa #voice:alvaro_astra
A gente fica tocando até o último presente ser aberto!
-> END

=== z6_futuros_amigos ===
#speaker:futuro_amigo #expr:sorrindo #voice:futuro_amigo
Mal podemos esperar pra dividir bancada, café e muitos shows com você na Biotech!
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Ainda tem muita ciência da biobio, muito show de rock e muita gente boa, na ficção e na vida real, esperando pra cruzar o teu caminho.</calm>
-> END

=== z6_lagartixa ===
#speaker:lagartixa #expr:diretora #voice:lagartixa
Última tomada da noite no tripé do píer! Hora de fechar o Álbum da Costa!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Álbum fechado com chave de ouro! Parabéns, Nathália!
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
<gold>Presente #2</gold> — Miniatura do Elmo de Ga'Hoole + bilhete rabiscado pelo Ezylryb: "Confie na moela, garota."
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
<gold>Presente #5</gold> — Romeu & Julieta (Edição Aniversário), com o Ato V riscado e uma escada de 3 degraus na margem.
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
