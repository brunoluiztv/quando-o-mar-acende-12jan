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
12 de Janeiro. Férias na praia: areia morna, bolsa vazia e brisa de mar no fim de tarde.
#speaker:nathalia #expr:ironica #voice:nathalia
Vim curtir minhas férias em paz e já deixaram uma carta lacrada na minha canga!
#speaker:nathalia #expr:ironica #voice:nathalia
E tem uma mesa com frasco vazio na areia mais pegadas de coruja subindo pra restinga.
#speaker:nathalia #expr:emocionada #voice:nathalia
Zero dias de sossego, mas fiquei curiosa. Vou ler a carta na canga primeiro!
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
    #speaker:nathalia #expr:cientista #voice:nathalia
    Um envelope sem remetente, lacrado em cera azul: <gold>"Maré das Histórias Favoritas — 12/01"</gold>.
    #speaker:narrador #expr:none
    <cyan>"Nas suas férias, a maré de aniversário conectou numa só costa os mundos, livros e bandas que você ama."</cyan>
    #speaker:narrador #expr:none
    <gold>"Missão 1: junte 3 ingredientes na praia (Água da Maré, Concha Azul e Brisa de Folha) e acenda o frasco."</gold>
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Que loucura linda! Sem assinatura nenhuma... só indo até o píer lá na frente pra descobrir!
    -> END
- else:
    { inspect_canga_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:nathalia #expr:derretida #voice:nathalia
    No verso da carta tem três desenhinhos fofos: Eevee, Pikachu e Rowlet lá na restinga!
    -> END
}

=== z1_bancada_biotech ===
{ not bioprocess_calibrated:
    #sfx:pipette_click #speaker:nathalia #expr:cientista #voice:nathalia
    Uma <cyan>Mesa de Praia</cyan> rústica com um frasco de vidro vazio esperando os ingredientes.
    { not ing_agua_mare or not ing_brilho_concha or not ing_brisa_folha:
        { not carta_misteriosa_lida:
            #speaker:nathalia #expr:ironica #voice:nathalia
            Melhor eu ler a <gold>carta misteriosa na canga</gold> antes pra saber o que procurar!
        - else:
            #speaker:nathalia #expr:cientista #voice:nathalia
            Falta reunir os 3 itens da carta com o Eevee, o Pikachu e o Rowlet ali na restinga!
        }
        -> END
    }
    { soren_following:
        #speaker:soren #expr:solene #voice:soren
        Os 3 ingredientes estão na mesa! Como pretende acender o Frasco do Mar Brilhante?
    - else:
        #speaker:nathalia #expr:cientista #voice:nathalia
        Água da maré, concha luminosa e brisa de folha na mesa! Só misturar no ritmo certo!
    }
    + [Seguir a ordem certinha: "Mistura limpa, zero improviso!"]
        ~ biotech_approach = "metodica"
        #speaker:nathalia #expr:cientista #voice:nathalia
        Mesmo na areia, mão firme vale ouro. Bora acender esse frasco!
        -> z1_executar_calibracao
    + [Ir no embalo das ondas: "Quero ver esse mar brilhar rápido!"]
        ~ biotech_approach = "curiosa"
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Se o mar inteiro pode acender de azul hoje, quero testar isso agora!
        -> z1_executar_calibracao
- else:
    #speaker:nathalia #expr:cientista #voice:nathalia
    O <cyan>Frasco do Mar Brilhante</cyan> já está aceso em azul vivo na mochila!
    -> END
}

=== z1_executar_calibracao ===
#minigame:biotech_lab
#item:frasco_mar #speaker:nathalia #expr:emocionada #voice:nathalia
Prontinho! O <cyan>Frasco Mar Brilhante</cyan> acendeu e entrou na Mochila para as batalhas!
-> END

=== z1_rowlet ===
~ ing_brisa_folha = true
#sfx:pokemon_flash #speaker:rowlet #expr:fofo #voice:rowlet
Rooow! (Rowlet entrega uma folhinha perfumada de <gold>Brisa de Folha & Sal</gold> e uma <cyan>Baga da Restinga</cyan>!)
#item:baga_restinga #speaker:nathalia #expr:derretida #voice:nathalia
<wave>Para tudo! Olha essa gravatinha de folha! E ainda me deu item pra Mochila!</wave>
+ [Ajeitar a gravatinha de folha com cuidado]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Hoo-hoo! (Ele gira a cabecinha 180 graus e pisca todo convencido pra você.)
    -> END
+ [Perguntar se ele já sabe voar em formação com o Soren]
    #speaker:rowlet #expr:fofo #voice:rowlet
    Rooow! (Ele estufa o peito redondo tentando parecer uma coruja guerreira de elmo.)
    #speaker:soren #expr:feliz #voice:soren
    A postura está aprovada! Só falta o capacete do tamanho de uma bolota.
    -> END

=== z1_pikachu ===
~ ing_brilho_concha = true
#sfx:pokemon_flash #speaker:pikachu #expr:faisca #voice:pikachu
Pika-pi! (Pikachu estende uma <gold>Concha de Brilho Azul</gold> cintilante e deseja Feliz Aniversário!)
+ [Agradecer fazendo carinho nas bochechas]
    #item:baga_restinga #speaker:nathalia #expr:derretida #voice:nathalia
    <wave>Obrigada, fofinho! Concha guardada — falta só juntar tudo na Mesa de Praia!</wave>
    -> END
+ [Perguntar quem trouxe ele até a restinga]
    #speaker:pikachu #expr:faisca #voice:pikachu
    Pika-chu! (Ele aponta pro norte com as duas orelhas e dá um joinha animado.)
    -> END

=== z1_eevee ===
~ ing_agua_mare = true
#speaker:eevee #expr:fofo #voice:eevee
Vee-vee! (Eevee rola um vidrinho de <gold>Água Cristalina da Maré</gold> até seus chinelos!)
+ [Fazer cafuné atrás das orelhas]
    #item:baga_restinga #speaker:nathalia #expr:derretida #voice:nathalia
    Se eu demorar nessa clareira não saio mais hoje. Água da maré garantida na bolsa!
    -> END
+ [Apostar qual evolução combina mais com a noite]
    #speaker:eevee #expr:fofo #voice:eevee
    Vee! (Eevee aponta com a patinha pro mar azul brilhante e depois pras estrelas.)
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Mar azul e céu estrelado... justo, combina muito comigo mesmo!
    -> END

=== z1_soren_intro ===
~ talk_soren += 1
{ talk_soren == 1:
    ~ soren_following = true
    #sfx:quorum_chime #speaker:soren #expr:solene #voice:soren
    Halt, viajante! Minhas garras estão sobre— quer dizer, feliz aniversário, Nathália!
    #speaker:nathalia #expr:derretida #voice:nathalia
    <wave>UM SOREN DE VERDADE?! Com elmo de Ga'Hoole e tudo?! Posso fazer carinho?</wave>
    #speaker:soren #expr:sem_elmo #voice:soren
    S-só um pouquinho no topo da cabeça... Ei! Vim ser sua escolta, não pelúcia!
    #speaker:soren #expr:feliz #voice:soren
    Suba pela trilha norte assim que acender o frasco na Mesa de Praia!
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
Oi, Nathália! Já mapeei todas as constelações desta noite pro nosso voo!
#speaker:nathalia #expr:derretida #voice:nathalia
<wave>Que pequena mais linda! Olha o tamanho dessas asinhas pintadas!</wave>
+ ["Você e o Rowlet formariam uma dupla imbatível!"]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Ele é bem redondinho e dorme em pé, mas aposto que já sabe ler o vento sul!
    -> END
+ ["Qual estrela está guiando a gente hoje?"]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    A mais azul de todas, brilhando bem em cima de um píer cheio de amigos!
    -> END

=== z1_lagartixa ===
~ camera_unlocked = true
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
CORTA! Eu sou a diretora da <gold>Lagartixa Filmes</gold>! Esse tripé aqui é seu Ponto de Foto!
#speaker:nathalia #expr:derretida #voice:nathalia
Uma lagartixa de boina e tripé na restinga?! Bora registrar essa praia agora!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Foto salva no Álbum da Pokédex! Nos vemos no próximo tripé da viagem!
-> END

=== z1_tentar_fugir_mar ===
~ wave_attempts += 1
{ wave_attempts < 3:
    #sfx:menu #speaker:narrador #expr:none
    A água morna bate nos seus pés. Tem uma baita viagem esperando lá em cima!
    -> END
- else:
    { not seen_exile_fakeout:
        ~ seen_exile_fakeout = true
        ~ easter_eggs_found += 1
        #sfx:doom_chord #speaker:narrador #expr:none
        <shake>EI!</shake> Tentando ir embora nadando no meio do seu aniversário?!
        <gold>FINAL SECRETO #2: EXÍLIO MARÍTIMO</gold>.
        #speaker:soren #expr:solene #voice:soren
        Nem o Pikachu e o Rowlet deixam alguém fugir de bolo hoje, Nathália!
        #sfx:tape_rewind #speaker:narrador #expr:none
        A maré devolve seus chinelos na areia seca.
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
    #item:insignia_gahoole #speaker:ezylryb #expr:sabio #voice:ezylryb
    Achou que ia achar um herói de capa limpa? Vida real tem cicatriz e garra faltando.
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Lyze de Kiel! É uma honra gigante conhecer você de verdade.
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Pega essa <gold>Insígnia de Ga'Hoole</gold> pra Mochila: corta metade do dano nas batalhas!
    + [Confiar na moela: "Sentir o vento antes de calcular!"]
        ~ gahoole_stance = "instinto"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Ha! <calm>Confie na sua moela</calm> e pare de duvidar do próprio voo, garota!
        -> END
    + [Unir os dois: "Intuição na moela e dado no caderno!"]
        ~ gahoole_stance = "equilibrio"
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Esperta! Sentir a rajada e saber ler a corrente — digna do Grande Carvalho!
        -> END
- else:
    { talk_ezylryb == 2:
        ~ easter_eggs_found += 1
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Quer história de guerra? Na Batalha das Garras de Gelo, Bico de Metal quase me pegou.
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        Perdi uma garra e ganhei esse olho torto, mas nunca perdi a coragem de voar no temporal!
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Se ele aparecer no nosso voo hoje, a gente dá o troco juntos!
        -> END
    - else:
        #speaker:ezylryb #expr:sabio #voice:ezylryb
        O Twilight ali na pedra está resmungando sobre um filme de 2008. Vai acalmar o bardo!
        -> END
    }
}

=== z2_gylfie_luneta ===
#item:pena_estrelas #speaker:gylfie #expr:estrelas #voice:gylfie
Pela luneta dá pra ver a neblina de La Push! Toma minha <cyan>Pena das Estrelas</cyan> pra Mochila!
+ [Olhar pela luneta]
    #speaker:nathalia #expr:cientista #voice:nathalia
    Nossa, a enseada lá na frente está completamente escura... precisa acender de azul!
    -> END
+ [Perguntar o que mais aparece no horizonte]
    #speaker:gylfie #expr:estrelas #voice:gylfie
    Luzes de Porto Alegre, árvores douradas, lanternas de Verona e um píer inteiro!
    -> END

=== z2_twilight_owl ===
{ not twilight_owl_befriended:
    #sfx:owl_hoot #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Hmph! Todo mundo ouve "Twilight" hoje e pensa em adolescente pálido brilhando!
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Eu apareci em 2003 com meu alaúde e minhas duas asas muito antes desse filme!
    + [Defender o bardo: "Você chegou cinco anos antes, mestre!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Justíssimo! Você trouxe poesia e voo de batalha antes de qualquer brilho no sol!
        -> z2_twilight_duelo
    + [Zoar rindo: "Relaxa, você tem penas de guerra e não purpurina no sol!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Relaxa, ninguém aqui vai sair cintilando na frente das corujas!
        -> z2_twilight_duelo
- else:
    #speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
    Quando chegarmos ao píer, quero conversar seriamente com aquele tal de Edward!
    -> END
}

=== z2_twilight_duelo ===
#speaker:twilight_coruja #expr:bardo #voice:twilight_coruja
Pois prove que conhece a verdadeira balada das corujas na arena!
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
#speaker:soren #expr:solene #voice:soren
Fique pronta para usar a Investida se o Bico de Metal tentar emboscar a gente no ar!
Soren abre as asas sobre o mar agitado. Vamos voar! #speaker:narrador #expr:none #minigame:owl_flight
-> zona3_entrada

=== zona3_entrada ===
#zone:zona3 #bgm:la_push_lullaby_rain #cutscene:cap3_lapush_bioluminescencia #speaker:narrador #expr:none
Vocês pousam na praia de ardósia de <gold>La Push</gold>. A neblina cobre os pinheiros.
#speaker:nathalia #expr:ironica #voice:nathalia
Ufa, despistamos o Bico de Metal! E colocaram até placa da Linha do Tratado na areia?!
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
    Pela regra do tratado, eu e a Alice não cruzamos esta linha na areia.
    #speaker:nathalia #expr:ironica #voice:nathalia
    Mas você veio desejar feliz aniversário mesmo assim?
    #speaker:edward #expr:treaty #voice:edward
    Sim. E o corujão de 2003 ali em cima me olhou feio o caminho inteiro.
    -> END
- else:
    { jacob_wolf_petted:
        #speaker:edward #expr:treaty #voice:edward
        Sério mesmo que você fez carinho naquele cachorro gigante bem na minha frente?!
        #speaker:nathalia #expr:derretida #voice:nathalia
        Ele virou um lobo fofinho! Impossível resistir, me julga depois!
        -> END
    - else:
        #speaker:edward #expr:treaty #voice:edward
        A propósito, a Bella gostou muito do seu humor. Aproveita o passeio!
        -> END
    }
}

=== z3_alice ===
#speaker:alice #expr:visao #voice:alice
Vi sete surpresas brilhando lá no píer... ops! Quase revelei o mistério antes da hora!
#speaker:nathalia #expr:ironica #voice:nathalia
Sete surpresas?! Você literalmente acabou de dar spoiler do final da festa!
#speaker:alice #expr:visao #voice:alice
Faz parte do meu charme! E o Jacob assinou um salvo-conduto pra todo mundo ir ao píer!
-> END

=== z3_brilho_neblina ===
~ sparkle_checks += 1
{ sparkle_checks < 3:
    #sfx:menu #speaker:narrador #expr:none
    Um reflexo suspeito pisca entre os pinheiros úmidos... parece purpurina no sol.
    -> END
- else:
    { not seen_twilight_fakeout:
        ~ seen_twilight_fakeout = true
        ~ easter_eggs_found += 1
        #sfx:doom_chord #speaker:narrador #expr:none
        <cyan>FINAL SECRETO #3: SESSÃO DA TARDE ETERNA</cyan>!
        Uma trilha dramática toca enquanto todo mundo se encara em silêncio na neblina!
        #speaker:bella #expr:ironica #voice:bella
        Se alguém disser "La Push, baby" mais uma vez, eu entro nesse mar gelado agora.
        #sfx:tape_rewind #speaker:narrador #expr:none
        O momento dramático acaba numa gargalhada geral.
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
    #item:amuleto_quileute #speaker:jacob #expr:fogueira #voice:jacob
    Fogueira acesa, Nathália! Toma esse <gold>Amuleto da Fogueira</gold> (-50% dano) pra Mochila!
    + [Pedir pra ele virar lobo fofinho pra ganhar carinho]
        ~ jacob_wolf_petted = true
        #sfx:quorum_chime #speaker:jacob #expr:lobo #voice:jacob
        Auu! Tudo bem, só porque é seu aniversário... mas sem rir das minhas orelhas!
        #speaker:nathalia #expr:derretida #voice:nathalia
        <wave>QUE LOBO GIGANTE MAIS FOFO!! Olha esse focinho! Posso apertar?!</wave>
        #speaker:edward #expr:treaty #voice:edward
        Inacreditável. A Linha do Tratado agora virou pet shop de praia?
        #speaker:bella #expr:ironica #voice:bella
        Ei, eu também queria fazer cafuné primeiro! Ele nem deixa comigo!
        -> END
    + [Rir da piada: "Obrigada por poupar meus ouvidos de La Push, baby!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Obrigada pela consideração, Jacob de cabelo comprido de 2008!
        -> END
    + [Perguntar pelo salvo-conduto da festa]
        #speaker:jacob #expr:fogueira #voice:jacob
        Tudo assinado! Até o Edward prometeu se comportar quando chegarmos no píer.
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
    Você também acha que essa neblina pede uma trilha indie e pipoca?
    + [Abraçar a nostalgia: "Eu reveria todos os filmes rindo e feliz!"]
        ~ twilight_stance = "nostalgic"
        #speaker:nathalia #expr:emocionada #voice:nathalia
        Pode falar o que quiser, mas essa neblina tem um conforto nostálgico ótimo.
        -> END
    + [Zoar com carinho: "Pede encarada dramática na chuva e casaco aberto no frio!"]
        ~ twilight_stance = "roast"
        #speaker:nathalia #expr:ironica #voice:nathalia
        Eu adoro esse caos adolescente! Só faltou a chuva caindo sem guarda-chuva.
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
#item:chocolate_charlie #speaker:charlie #expr:pai #voice:charlie
Trouxe casaco? Tenho <gold>Chocolate Quente</gold> na térmica — botei na sua Mochila (+HP e regen)!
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
~ camera_unlocked = true
#sfx:camera_shutter #speaker:lagartixa #expr:diretora #voice:lagartixa
CORTA! A Linha do Tratado, a fogueira e a neblina no mesmo plano!
#speaker:nathalia #expr:derretida #voice:nathalia
Lagartixa Diretora montou tripé até em La Push! Bora registrar essa praia!
#minigame:gecko_photo
#speaker:lagartixa #expr:diretora #voice:lagartixa
Enquadramento impecável! Essa vai direto pro seu Álbum na Pokédex!
-> END

=== z3_garrafa_klein ===
#sfx:quorum_chime #speaker:nathalia #expr:cientista #voice:nathalia
Uma <cyan>Garrafa de Klein</cyan> de vidro marinho... dentro e fora sem fronteira.
#speaker:soren #expr:sem_elmo #voice:soren
Parece que tem uma banda de Porto Alegre tocando exatamente isso logo ali adiante!
-> END

=== z3_mare_apagada ===
{ not bioprocess_solve:
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    Olha essa enseada no breu. As pequenas luzes do mar estão todas separadas no escuro.
    #speaker:nathalia #expr:cientista #voice:nathalia
    Hora de juntar esses pontinhos de luz azul na água e acender a enseada inteira!
    #battle:quorum_tide
    #sfx:quorum_chime #speaker:nathalia #expr:emocionada #voice:nathalia
    Aaaaah! Olha a bioluminescência subindo na crista de todas as ondas!
    #speaker:ezylryb #expr:sabio #voice:ezylryb
    <calm>Viu só? Uma luz sozinha não tem defeito nenhum. Só fica mais forte em grupo.</calm>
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
NÃO ACREDITO! Astra Centauri, QEVA? e Warpaint dividindo o mesmo palco?!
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
    Cartaz colado no tijolo: <gold>"Bar Glória — Rua General Lima e Silva • Hoje: Especial 12/01"</gold>.
    -> END
- else:
    { inspect_gloria_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:nathalia #expr:ironica #voice:nathalia
    No verso do cartaz tá escrito: <cyan>"Passe livre pros shows da Cidade Baixa e chimarrão liberado."</cyan>
    -> END
}

=== z4_alvaro ===
~ talk_alvaro += 1
{ talk_alvaro == 1:
    #item:palheta_jaguar #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    E aí, Nathália! Trouxemos <cyan>Garrafa de Klein</cyan> e <cyan>Pelas Minhas Mãos</cyan> direto de POA!
    + ["Vocês montaram esse vitral na Cidade Baixa só pro meu aniversário?!"]
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Uma noite dessas merece palco à altura! Toma essa palheta de palco pra sua Mochila!
        -> END
    + ["Como uma Garrafa de Klein virou música em Ré Menor?"]
        #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
        Quando o som dá a volta inteira sem borda, ele sempre volta pra quem sente!
        -> END
- else:
    #speaker:alvaro_astra #expr:poa #voice:alvaro_astra
    O console ali no palco já está ligado com todas as seis faixas. Escolhe lá!
    -> END
}

=== z4_isabela ===
#speaker:isabela_astra #expr:poa #voice:isabela_astra
O que foi não volta, mas hoje a gente faz essa noite inteira brilhar pelas nossas mãos!
#speaker:nathalia #expr:emocionada #voice:nathalia
Esse vitral rosa e ciano atrás de vocês parece saído direto do clipe.
#speaker:isabela_astra #expr:poa #voice:isabela_astra
E a Garrafa de Klein flutuando combina perfeitamente com o mar aceso lá fora!
-> END

=== z4_caetano ===
~ caetano_met = true
#item:chimarrao_caetano #speaker:caetano_astra #expr:poa #voice:caetano_astra
E aí, Nathália! Segurando o baixo e a cuia de chimarrão aqui no palco!
#speaker:caetano_astra #expr:poa #voice:caetano_astra
<gold>"Amanhã é quarta-feira, minha bacana!"</gold> Feliz aniversário!
+ [Aceitar um gole de chimarrão antes do som]
    #speaker:nathalia #expr:ironica #voice:nathalia
    Chimarrão no camarim antes do show de aniversário? Patrimônio cultural absoluto!
    #speaker:caetano_astra #expr:poa #voice:caetano_astra
    Tá bem cevado! Agora escolhe se vai tocar ou dançar com a gente lá no console!
    -> END
+ [Elogiar o timbre do baixo em Garrafa de Klein]
    #speaker:caetano_astra #expr:poa #voice:caetano_astra
    Valeu! Esse grave segura a volta inteira do som quando a casa enche!
    -> END

=== z4_milena ===
~ qeva_met = true
#speaker:milena_qeva #expr:qeva #voice:milena_qeva
Oi, Nathália! Feliz aniversário! Que alegria trazer o som da QEVA? pra essa festa!
+ ["Adoro Anjo Azul e O Tempo nas Minhas Mãos!"]
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    <wave>As duas estão no setlist do console! Escolhe lá se quer tocar ou só dançar!</wave>
    -> END
+ ["Que clima incrível misturar vocês com Astra Centauri!"]
    #speaker:milena_qeva #expr:qeva #voice:milena_qeva
    Tem tudo a ver! A gente preparou <cyan>Anjo Azul</cyan> com carinho especial pra hoje!
    -> END

=== z4_conrad ===
~ qeva_met = true
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Bateria afinada e baquetas prontas pra tocar <cyan>O Tempo nas Minhas Mãos</cyan> hoje!
#speaker:nathalia #expr:emocionada #voice:nathalia
Esse pulso de bateria em <cyan>O Tempo nas Minhas Mãos</cyan> arrepia antes do show começar!
#speaker:conrad_qeva #expr:qeva #voice:conrad_qeva
Sobe no console e manda ver nas pistas ou nas setas de dança!
-> END

=== z4_vitor ===
~ qeva_met = true
#speaker:vitor_qeva #expr:qeva #voice:vitor_qeva
Baixo plugado pra segurar o groove de <cyan>Anjo Azul</cyan> e <cyan>O Tempo nas Minhas Mãos</cyan>!
#speaker:nathalia #expr:derretida #voice:nathalia
Com essa cozinha no palco eu topo até arriscar uns passos no modo dança!
-> END

=== z4_emily ===
~ talk_emily += 1
{ talk_emily == 1:
    #item:palheta_jaguar #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    Pluguei minha Fender Jaguar 1966 Olympic White no delay pra tocar <cyan>Common Blue</cyan>!
    #speaker:nathalia #expr:emocionada #voice:nathalia
    A Jaguar branca clássica! Eu consigo ouvir esse timbre etéreo em <cyan>Undertow</cyan> daqui.
    #speaker:warpaint_emily #expr:emily #voice:warpaint_emily
    <wave>Luz baixa, reverb longo e zero pressa — do jeito que uma noite boa pede.</wave>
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
    <wave>Rickenbacker 4001 e Precision Bass afiadíssimos pra Undertow e Common Blue!</wave>
    + ["Essa linha de baixo de Undertow gruda na cabeça por dias!"]
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Essa é a ideia! Sobe lá no palco e segura o groove — tocando ou dançando!
        -> END
    + ["Qual é o segredo desse timbre hipnótico ao vivo?"]
        #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
        Deixar cada nota respirar no espaço entre o bumbo e a guitarra!
        -> END
- else:
    #speaker:warpaint_jenny #expr:jenny #voice:warpaint_jenny
    O baixo já está no ponto. Só falta você escolher a música lá no console!
    -> END
}

=== z4_theresa ===
#speaker:warpaint_theresa #expr:theresa #voice:warpaint_theresa
Mustang 66 Dakota Red ligada! <cyan>Common Blue</cyan> e <cyan>Undertow</cyan> estão no setlist do palco!
#speaker:nathalia #expr:emocionada #voice:nathalia
A Dakota Red combinando com as luzes do beco! Esse line-up tá absurdo!
-> END

=== z4_stella ===
#speaker:warpaint_stella #expr:stella #voice:warpaint_stella
Pratos Istanbul e caixa Acrolite prontos pra <cyan>Undertow</cyan>! Só contar o tempo!
#speaker:nathalia #expr:ironica #voice:nathalia
Prometo tentar não perder o compasso na frente da Stella Mozgawa!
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
<gold>Ponto de Memória — Estrada de Valfenda</gold>.
O som da flauta pastoral e da harpa renova seu fôlego. HP restaurado.
-> END

=== z_lotr_gandalf ===
~ talk_gandalf += 1
{ not lotr_fellowship_sealed:
    #sfx:staff_chime #speaker:gandalf #expr:sabio #voice:gandalf
    <calm>Um mago nunca se atrasa, Nathália Bolseiro-de-coração. Nem se adianta.</calm>
    #speaker:gandalf #expr:sabio #voice:gandalf
    Ele chega exatamente quando pretende chegar — especialmente no seu aniversário!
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
Excelente escolha! Mostre à Sociedade a alegria de hoje no círculo de fogos!
#battle:lotr_council
~ lotr_fellowship_sealed = true
#sfx:firework_pop #speaker:gandalf #expr:fogos #voice:gandalf
<gold>BOOM!</gold> Dragões dourados e borboletas de luz cruzam o céu de Valfenda!
#speaker:nathalia #expr:emocionada #voice:nathalia
Isso foi muito melhor que os fogos dos 111 anos do Bilbo!
-> END

=== z_lotr_frodo ===
#item:broche_elfico #speaker:frodo #expr:bolseiro #voice:frodo
Feliz aniversário, Nathália! Toma um <gold>Broche de Folha Élfica</gold> (-50% dano) pra jornada!
+ [Perguntar sobre a festa de 111 anos do Bilbo]
    #speaker:frodo #expr:bolseiro #voice:frodo
    Tio Bilbo adoraria ver fogos assim — e principalmente uma mesa farta de amigos!
    -> END
+ [Elogiar o colete do Condado e a coragem dele]
    #speaker:frodo #expr:bolseiro #voice:frodo
    Com amigos como Sam, você e o Soren por perto, até o caminho mais longo fica leve!
    -> END

=== z_lotr_sam ===
#item:lembas_athelas #speaker:sam #expr:leal #voice:sam
Se vai viajar até Verona, leva <gold>Pão de Lembas</gold> na Mochila (+HP e regeneração)!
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
Espera... essa erva solta compostos aromáticos e calmantes só na infusão em água quente?!
+ [Elogiar a botânica de Passolargo: "Extração natural perfeita!"]
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Você entende rápido! Nas mãos certas, até uma erva humilde salva um dia inteiro.
    -> END
+ [Agradecer o cuidado do Passolargo com o grupo]
    #speaker:aragorn #expr:passolargo #voice:aragorn
    Você tem o mesmo espírito de quem protege os amigos sem pedir aplauso. Feliz dia!
    -> END

=== z_lotr_legolas_gimli ===
#speaker:gimli #expr:anao #voice:gimli
Esse elfo orelhudo já contou dezessete faíscas de fogos, mas eu acertei dezoito velinhas!
#speaker:legolas #expr:elfo #voice:legolas
Isso ainda conta como apenas um bolo de aniversário, Mestre Anão.
+ [Propor um empate oficial em honra ao aniversário]
    #speaker:gimli #expr:anao #voice:gimli
    Haha! Um brinde junto com um elfo? É... por você, Nathália, eu aceito!
    #speaker:legolas #expr:elfo #voice:legolas
    E que seja o início de uma amizade tão firme quanto a da Sociedade!
    -> END
    + [Perguntar quem corta o bolo melhor: arco ou machado]
        #speaker:gimli #expr:anao #voice:gimli
        Machado dá fatias generosas! Mas o anfitrião secreto do píer exigiu espátula!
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
    + [Chutar "Meio de cultura com ágar!"]
        #sfx:menu #speaker:narrador #expr:none
        A pedra pisca confusa em azul de laboratório, mas não abre. Palavra élfica errada!
        -> END
    + [Chutar "Batata frita com cheddar!"]
        #speaker:sam #expr:leal #voice:sam
        Ótima pedida, senhorita! Mas eu acho que a senha quer dizer "amigo" em élfico!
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
    Pães de <gold>Lembas</gold> embrulhados em folhas de Mallorn e tortinhas de maçã do Condado.
    #speaker:nathalia #expr:emocionada #voice:nathalia
    Um piquenique entre o Condado e Valfenda. Ninguém passa fome nessa viagem!
    -> END
- else:
    { inspect_lembas_count == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:sam #expr:leal #voice:sam
    Já garantimos o primeiro café da manhã, o segundo café da manhã e as onze horas!
    #speaker:nathalia #expr:derretida #voice:nathalia
    Hobbits realmente sabem celebrar um aniversário com prioridade alimentar!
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
    #item:caneta_verona #speaker:julieta #expr:afiada #voice:julieta
    Se o Romeu jurar pela lua hoje, eu corto o texto na hora! Toma minha <gold>Caneta Final Feliz</gold>!
    + ["Finalmente uma Julieta com senso prático!"]
        #speaker:nathalia #expr:ironica #voice:nathalia
        Zero paciência pra discurso lunar! Já somos melhores amigas.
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
Mas ó! Como alcançarei tamanha sacada sem asas de poesia?!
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
~ talk_mercuccio += 1
{ talk_mercuccio == 1:
    #item:mascara_mercuccio #speaker:mercuccio #expr:sagaz #voice:mercuccio
    Rainha Mab hoje entregou confete! Toma minha <gold>Máscara de Veludo</gold> (-50% dano) pra Mochila!
    + ["Adorei esse chapéu emplumado, Mercúcio!"]
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Obrigado! Com você na plateia eu troco qualquer espada por um solo de risada!
        -> END
    + ["Promete que não tem drama no Ato V hoje?"]
        #speaker:mercuccio #expr:sagaz #voice:mercuccio
        Palavra de bufão! Só festa, música alta e bolo no píer!
        -> END
- else:
    { talk_mercuccio == 2:
        ~ easter_eggs_found += 1
    }
    #speaker:mercuccio #expr:sagaz #voice:mercuccio
    <wave>Uma praga em ambas as casas... que esquecerem de trazer guardanapo pro bolo!</wave>
    #speaker:nathalia #expr:ironica #voice:nathalia
    Shakespeare aprovaria essa edição revisada de aniversário!
    -> END
}

=== z5_escada ===
#speaker:nathalia #expr:ironica #voice:nathalia
Uma escada de madeira perfeitamente estável de três degraus. Tragédia evitada por logística.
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
    Você chegou, Nathália! A gente juntou essa turma inteira pra comemorar com você!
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
                <shake>Haha, não cola mais!</shake> <gold>FELIZ ANIVERSÁRIO!</gold>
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
        <calm>Sério: ter você por perto deixa qualquer dia mais leve. Feliz aniversário!</calm>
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
    { music_vibe == "warpaint" or music_vibe == "qeva":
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
    <calm>Feliz aniversário, Nathália. Eu e a Molly guardamos este cartão para você.</calm>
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
Hmm... aceito o elogio. Feliz aniversário, Nathália!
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
#speaker:caetano_astra #expr:poa #voice:caetano_astra
Ô mestre anão, ô delegado! Experimentam um chimarrão quente pra acompanhar o show!
#speaker:gimli #expr:anao #voice:gimli
Por minha barba, essa erva amarga num porongo tem fibra de montanha! Gostei!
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
#speaker:nathalia #expr:emocionada #voice:nathalia
Sério?! Gente de laboratório que também gosta de som indie e corujas?!
#speaker:bruno #expr:emocionado #voice:bruno
<calm>Esse é só o começo de um ciclo cheio de risadas e boas amizades pra você.</calm>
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
<gold>PRESENTE #1 (Fita Ciano)</gold>: Um frasco luminoso do Mar Brilhante que acende quando você sorri!
-> END

=== festa_presente_2 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_2 #speaker:narrador #expr:none
<gold>PRESENTE #2 (Fita Dourada)</gold>: Réplica do elmo de <gold>Soren</gold> com um bilhete rabiscado do Ezylryb!
-> END

=== festa_presente_3 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_3 #speaker:narrador #expr:none
<gold>PRESENTE #3 (Fita Prata)</gold>: Garrafa de Klein de vidro + concha brilhante de La Push!
-> END

=== festa_presente_4 ===
~ gifts_opened += 1
#sfx:quorum_chime #keepsake:gift_4 #speaker:narrador #expr:none
<gold>PRESENTE #4 (Fita Vinho)</gold>: Vinil triplo: <cyan>Astra Centauri</cyan>, <cyan>QEVA?</cyan> e <gold>Warpaint</gold>!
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
<gold>PRESENTE #7 (Fita Esmeralda de Valfenda)</gold>: Ramo de Athelas + luz de Eärendil e fogos de dragão!
-> END
