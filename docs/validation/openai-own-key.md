# OpenAI com chave própria — verificação de 13/12/2026

## Alterações

- OPENAI_API_KEY pedido e guardado pelo campo seguro; nunca incluído no código, navegador ou relatórios.
- Onze módulos de inferência migrados: correções de habilidades, exames, defesa de classe/nível, entrevistas, comprovativos de plano/Lilas, leitura, Teacher texto/voz/memória e os dois relays Live.
- Cliente oficial OpenAI, sem inferência via Lovable Gateway e sem fallback. Tipos do antigo protocolo Live permanecem como importações `type`, sem executar o SDK Gateway.
- Modelos existentes preservados, removendo apenas o prefixo `openai/`. Voz dinâmica do Teacher passa de Gemini para OpenAI TTS com coral/onyx; ficheiros de áudio e catálogos Sulafat não alterados.
- Live nativo `/v1/live/sessions` e sideband `/v1/live/sessions/{id}/attach`, conforme documentação e tipos do cliente OpenAI 7.74.0. Mantidos protocolo do aplicativo, tickets, autorização, avaliação server-owned, delegação, limites, heartbeat e drenagem de finalização. Browser não pode enviar comandos ao modelo pelo data channel.
- Erros do fornecedor sanitizados; sem cabeçalhos, credenciais ou mensagem bruta nos logs. Pedidos não são repetidos automaticamente.

## Verificações

- 1.171 testes passam, 7 ignorados (integrações opt-in e teste de plano de áudio legado).
- 77 testes focados passam novamente após a última revisão do adaptador; 14 novos casos cobrem chave ausente, prefixos, streaming, 401/402/403/404/429, sem fallback, fala dinâmica, transcrição, Live, replay, heartbeat, Stop e limpeza de criação cancelada.
- Compilação da plataforma sem erros.
- Consulta autenticada a `/v1/models`: apenas gpt-4o-mini listado. Consultas individuais a gpt-6-astra, gpt-6-luna, gpt-live-1.1, gpt-transcribe e gpt-4o-mini-tts devolveram 404. Isto não demonstra acesso a esses modelos.
- Exercício real no navegador com aluno temporário: Jogos → Desafio da leitura, nível 9 → leitura escrita → interpretação. A chamada autenticada tentou OpenAI; o servidor registou permission_denied. A página conservou a resposta, mostrou indisponibilidade e reativou o botão. Nenhum erro JavaScript.
- Nenhuma resposta bem-sucedida, transcrição, áudio dinâmico ou conversa Live confirmada com esta chave. Sem tentativas repetidas de geração após a negação.
- Áudios gravados sem alterações no diff.

## Pendente do dono

- Decidir se substitui os modelos de texto por gpt-4o-mini (pergunta enviada), ou concede acesso aos modelos já registados. Não substituídos silenciosamente.
- Permitir modelos de transcrição, TTS e Live na OpenAI; a disponibilidade atual não está confirmada.
- Publicar a mesma revisão no Lovable e no Cloudflare após resolver acesso; nenhuma implantação feita. A ponte externa permanece, e a chave só fica no Lovable Cloud.
- Confirmar a voz num aparelho físico depois de a OpenAI permitir a chamada.
