# Sulafat — Classes 2 a 7

## Estado parcial

O dono autorizou a geração e validação do pacote, estimado em aproximadamente 14 créditos, e pediu a retoma em 11/12/2026. Foram guardados mais nove lotes (20–28); o serviço recusou o lote 29 com `credits_exhausted`. Existem agora 29 dos 37 lotes. **Nenhum pacote incompleto foi ativado nas aulas.** A 1ª Classe, o currículo, os exames e as Classes 8–24 não foram alterados.

- Âmbito: 148 aulas (2: 16; 3: 24; 4: 21; 5: 20; 6: 28; 7: 39).
- Plano: 3.447 falas únicas, das quais 50 reutilizam Sulafat da 1ª Classe e 3.397 precisam de gravação nova.
- Voz utilizada: Sulafat, `google/gemini-3.8-flash-tts`; português brasileiro com exemplos ingleses, inglês americano em ritmo natural.
- Concluídos e guardados no CDN deste projeto: lotes 01–28 e 31, aproximadamente 153,1 minutos. Os nove novos lotes acrescentam 52,3 minutos; todos reproduziram no Chromium online e por Blob do cache `lesson-audio` com a rede desligada.
- Ainda não gerados: **29–30 e 32–37**, oito lotes. O pedido 29 foi recusado por `credits_exhausted`, sem resultado nem identificador de trabalho; não há tarefas de geração pendentes. Os pedidos 20 e 21 anteriormente recusados foram concluídos nesta retoma.
- Limites das falas: medidos localmente com Whisper small e alinhamento global; diferenças ficam sinalizadas para revisão, nunca aprovadas silenciosamente.
- Integração e teste offline da aula: pendentes do pacote completo e da revisão das diferenças.
- Dezassete lotes têm medições guardadas; 113 falas precisam de revisão de transcrição/alinhamento, sobretudo nos lotes 08 e 15. Isto não confirma erros de gravação. Os lotes 17–19 estão gravados, mas ainda não medidos.
- Os 20 ficheiros também reproduziram offline por Blobs do cache; não foi testada uma aula com o novo pacote. Três testes do levantamento passaram.
- Os trabalhos concluídos registam 8,342 créditos de geração de áudio (5,493 anteriores + 2,849 nesta retoma). O saldo consultado no início da retoma era 4,60 créditos; a estimativa dos 17 lotes, baseada no custo por palavra dos lotes anteriores, era 4,48 créditos. O serviço interrompeu a retoma por falta de créditos. Estes valores não atribuem o restante consumo do workspace à geração de áudio.
- Resultados desta retoma: `sulafat-classes-two-seven-resume-playback.json`; nove durações válidas e reprodução online/offline verificadas. A revisão das falas, os limites e a integração nas aulas continuam pendentes; não confundir reprodução do ficheiro com cobertura da aula.

## Geração concluída (11/12/2026)

Os oito lotes em falta (29, 30, 32–37) foram gravados a partir do plano aprovado, que foi regenerado e conferido como idêntico ao guardado. Somam 39,9 minutos e 2,181 créditos; os 37 lotes totalizam cerca de 193 minutos e 10,523 créditos de geração. Os oito ficheiros novos respondem com `audio/mpeg` no servidor de pré-visualização; ainda não foram medidos nem reproduzidos no navegador offline. Este parágrafo substitui as indicações de lotes em falta acima. Continuam pendentes: medição dos lotes 17–19, 29, 30 e 32–37, revisão das diferenças, empacotamento e integração nas aulas.

O levantamento aceita agora `SULAFAT_FROM`, `SULAFAT_TO`, `SULAFAT_PREFIX`, `SULAFAT_EXCLUDE` e `SULAFAT_EXAMS` para outras faixas; sem variáveis produz exatamente o plano das Classes 2–7. O plano das Classes 8–16 e da escuta dos exames está em `sulafat-classes-eight-sixteen-plan.json` (2.773 falas novas, 41 lotes) e aguarda autorização de custo.

## Retoma sem gravações duplicadas

1. Executar `bun scripts/export-classes-two-seven-sulafat-plan.ts` e `python3 scripts/prepare-classes-two-seven-audio.py`.
2. Restaurar as medições guardadas e descarregar os MP3 existentes pelos seus ponteiros em `src/assets/audio/sulafat-classes-2-7-NN.mp3.asset.json`, quando `/tmp` tiver sido apagado. Converter para WAV apenas para análise; nunca voltar a gerar os lotes 01–28 ou 31.
3. Gerar cada lote restante individualmente pelo CLI, com Sulafat e as mesmas instruções de entrega. O serviço permite **três gravações simultâneas**, não cinco. Não definir `maxOutputTokens=16384`: esse parâmetro foi recusado; as chamadas seguintes sem ele funcionaram.
4. Para uma chamada interrompida que devolva um identificador de trabalho, consultar esse trabalho antes de repetir a gravação. Dois pedidos iniciais falharam com `invalid_request`, sem resultado; nenhum MP3 aproveitável foi perdido.
5. Medir os lotes com `python3 scripts/align-classes-two-seven-audio.py NN ...`. `--reindex` reaproveita transcrições locais já existentes; não chama serviços pagos.
6. Rever as diferenças (sobretudo palavras isoladas, nomes de letras e grafias fonéticas). Um erro de transcrição não prova um erro da professora. O início de “Isto é um quarto” foi corrigido no alinhamento, sem regenerar o áudio.
7. Só depois de todos os lotes e limites estarem completos, executar `python3 scripts/package-classes-two-seven-audio.py`. O script recusa ficheiros ausentes, limites não resolvidos e substituição de catálogos existentes.
8. Integrar os catálogos por classe com carregamento separado e cache dos 37 MP3; conservar o âmbito da Sulafat, a 1ª Classe e a voz anterior fora das Classes 2–7. Testar cobertura, prática/provinha sem voz genérica e reprodução offline antes de concluir o roadmap.

As medições e o plano aprovados ficam junto deste relatório para permitir retoma depois de `/tmp` ser apagado. Nenhum ficheiro de áudio de aluno, senha ou sessão faz parte deste material.
## Classes 8–16 e escuta dos exames B1/B2 (11/12/2026)

- Plano: `sulafat-classes-eight-sixteen-plan.json`; lotes: `sulafat-classes-eight-sixteen-batches.json` (41 lotes; 01–30 português, 31–41 inglês, incluindo a escuta dos exames).
- Gravados e guardados: 01–22 (`src/assets/audio/sulafat-classes-8-16-NN.mp3.asset.json`), 98,6 minutos, 5,376 créditos. Trabalhos em `sulafat-classes-eight-sixteen-jobs.json`.
- Em falta por saldo esgotado: 23–30 e 31–41. Retoma: recriar os `NN.txt` a partir do ficheiro de lotes (linhas separadas por `<short pause>`), gravar só os em falta, três de cada vez, sem `maxOutputTokens`.
- Lotes ingleses (31–41): instrução "native General American pronunciation at natural conversational speed, never slowed down or over-enunciated".
- Ritmo medido nas Classes 2–7 (sílabas por segundo de fala, `silencedetect`): 1ª Classe 4,87; lotes 31–33 e 37 ≈ 4,4–4,6; 34–36 ≈ 4,0–4,2; inglês dentro das explicações 4,72.

## Integração (11/12/2026)

Os 37 lotes foram medidos (números por extenso comparados com algarismos via num2words). 138 falas sinalizadas: 76 aceites como diferenças de transcrição, 62 excluídas (sem fala medida ou limites com a linha vizinha), lidas pela voz do aparelho. Pacote único `src/lib/voice-pack-classes-2-7.json` (5.422 chaves) no catálogo Sulafat sem âmbito; frases partilhadas de elogio/orientação mantêm a voz anterior. Nenhuma gravação nova.


## Verificação atual — 12/12/2026

- Plano originalmente gravado: 3.447 falas, todas resolvidas pelo catálogo partilhado; 3.421 usam Sulafat, 26 orientações partilhadas reutilizam gravações anteriores. Catálogo atual: 5.514 chaves e 121 ficheiros (37 lotes originais e gravações partilhadas/revisões). Não houve gravação nova nesta retoma.
- Os 37 lotes originais foram descarregados completos e reproduzidos no Chromium online e por Blob do cache com a internet desligada. Todos os ficheiros do catálogo constam do inventário de download offline.
- A comparação com o currículo e explicações atuais levantou 4.732 falas: 2.687 resolvem Sulafat, 27 usam outra gravação existente e 2.018 ainda não têm gravação exata. São sobretudo acréscimos posteriores ao plano gravado; não representam 2.018 áudios perdidos. Continuam na voz do aparelho. `scripts/check-classes-two-seven-audio.ts` permite repetir o levantamento contra o plano original ou uma exportação atual.
- Sequências mistas agora preservam cada gravação existente, em vez de abandonar o bloco completo quando uma fala nova não tem áudio. A 1ª Classe mantém o seu catálogo estrito sem substituição.
- Produção local: preparação com percentagem real até 100%, worker ativo e páginas/áudios/imagens guardados; reabertura de Minijogos totalmente offline com a conta mantida. É uma verificação local, não uma publicação no domínio real nem escuta humana num telefone.
- Os parágrafos históricos acima sobre lotes em falta e 62 linhas ainda excluídas não descrevem o catálogo atual: todos os 37 lotes e as revisões do catálogo atual estão presentes. O que resta sem gravação são as falas acrescentadas depois.

## Falas acrescentadas — 13/12/2026

O dono autorizou gravar as 2.018 falas sem gravação exata das Classes 4–7 e respondeu "só Classes 4–7" quanto às 1.394 das Classes 17–24 (grupo `b` do plano, não gravado).

- Plano e blocos: `sulafat-additions-plan.json` (3.412 falas; grupo `a` = Classes 4–7) e `sulafat-additions-batches.json` (51 blocos do grupo `a`: 01–44 português, 45–51 inglês; 52–73 grupo `b`). Linhas separadas por `<short pause>`.
- Pedido: `google/gemini-3.8-flash-tts`, voz Sulafat via `generationConfig.speechConfig.voiceConfig.voice`, sem `maxOutputTokens`. `speech_style` português: "A warm, calm teacher explaining in Brazilian Portuguese at an unhurried, clear pace. Pronounce every English word or example with native General American pronunciation. Read each line exactly as written, and leave a clear silent pause wherever the text says <short pause>; never speak the words short pause." Inglês: "Native General American pronunciation at natural conversational speed, never slowed down or over-enunciated." seguido da mesma frase sobre pausas.
- Gravados: 45 blocos, 10,999 créditos (`sulafat-additions-jobs.json`). Recusados por `credits_exhausted`, sem trabalho criado: 41, 44, 47, 48, 50, 51 (427 falas).
- Medição com `align-classes-two-seven-audio.py` (`SULAFAT_WORK=/tmp/sadd`): 44 falas sinalizadas; 22 aceites (números transcritos em algarismos, "sexta -feira", "A cor do" ouvido como "Acordo"), 22 excluídas e lidas pela voz do aparelho.
- Empacotamento: `scripts/package-sulafat-additions.py` converte para MP3 64 kbit/s, guarda no CDN deste projeto e escreve `src/lib/voice-pack-sulafat-additions.json` (2.808 chaves, 1.569 falas). Só preenche chaves que não tinham gravação.

## Pendências concluídas — 13/12/2026

- Concluídos exclusivamente os seis blocos 41, 44, 47, 48, 50 e 51 (427 falas) e as 22 exclusões. Os 45 blocos anteriores não foram gerados de novo; as 2.808 chaves anteriores são byte-equivalentes como objetos no catálogo final.
- Correções em quatro pequenos blocos e uma tomada individual para a única frase com uma palavra trocada na primeira correção. Dez tomadas iniciais e uma corretiva custaram 1,292 créditos; duas transcrições independentes custaram 0,013 créditos (total de media nesta retoma: 1,305).
- Todas as 2.018 falas do grupo a resolvem Sulafat, 3.329 chaves no catálogo de acréscimos; zero blocos pendentes e zero exclusões. Grupo b (Classes 17–24) intacto e não gravado.
- Todos os 449 limites novos estão dentro da duração real do ficheiro. As duas diferenças numéricas restantes foram resolvidas pela expansão cardinal portuguesa da transcrição (3 e 45; 2026), sem deslocar os limites medidos.
- Os onze MP3 novos responderam com ficheiro completo, foram guardados no cache lesson-audio e reproduziram por Blob no Chromium com a internet desligada. Inventário offline e seleção Sulafat verificados por 15 testes em cinco ficheiros.
- Script de retoma: package-sulafat-finish.py apenas acrescenta chaves, nunca substitui tomadas anteriores. Medições e trabalhos ficam em sulafat-additions-finish-measurements.json e sulafat-additions-jobs.json; estados em sulafat-additions-review.json.
- Escuta humana no telefone do dono e atualização da implantação Cloudflare continuam por fazer; não confundir as verificações locais com publicação.
