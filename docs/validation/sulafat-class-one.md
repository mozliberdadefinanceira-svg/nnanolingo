# Validação Sulafat — 1ª Classe

## Resultado

- Catálogo: 329 ficheiros / 512 entradas de fala. Todos os 329 ficheiros têm duração e limites de trechos válidos.
- 16 ficheiros já eram dados como validados no roadmap original; não há relatório individual desses 16 no ZIP importado. Não foram retranscritos.
- Os 313 restantes foram transcritos nesta atualização, em seis lotes de gravações existentes, com `openai/gpt-transcribe`. Nenhuma gravação foi gerada ou alterada.
- 300 dos 313 tiveram correspondência de pelo menos 85% das palavras após normalizar acentos, maiúsculas e pontuação. Os 13 restantes foram sinalizados abaixo. O limiar é uma triagem, não uma garantia de qualidade de voz.
- Uma transcrição automática não distingue sempre a pronúncia do texto: nomes próprios, exemplos fonéticos e palavras inglesas curtas podem ser reconhecidos incorretamente. Os trechos sinalizados continuam no app sem mudanças.

## Diferenças sinalizadas e revisão

| Ficheiro | Texto previsto / diferença | Resultado da revisão de transcrição |
|---|---|---|
| class1-rest-010.mp3 | “do you”, “du-iu”, “ai” | Transcrição trocou grafias fonéticas (“do you”, “i”); precisa de escuta humana para confirmar a explicação. |
| class1-rest-066.mp3 | “Está bem, ok” | “Está bem, okay”: equivalente; diferença de grafia, não de conteúdo. |
| class1-rest-082.mp3 | “Tá bom, ok” | “Tá bom, okay”: equivalente. |
| class1-rest-089.mp3 | “you're”, “WEL”, “kâm” | Reconheceu “your”, “well”, “come”; não é prova de pronúncia errada. Escuta humana para conferir o guia fonético. |
| class1-rest-134.mp3 | “Eu entendo. Obrigado” | Reconheceu “Eu entendo. Obrigada”; diferença de género da palavra final, a conferir por escuta. |
| class1-rest-163.mp3 | “It” | A palavra curta aparece junto da explicação seguinte; alinhamento automático não isolou o trecho. |
| class1-rest-165.mp3 | “My name is Ana” | “My name is Anna”: nome próprio com grafia alternativa. |
| class1-rest-167.mp3 | “She is Ana” | “She is Anna”: nome próprio com grafia alternativa. |
| class1-rest-169.mp3 | “He is Rui” | Reconheceu “He is we”; nome próprio Rui precisa de escuta humana. |
| class1-rest-215.mp3 | “I am Ana, and you?” | “I am Anna, and you?”: nome próprio com grafia alternativa. |
| class1-completion-002.mp3 | “Boa noite (ao despedir-se)” | Ouve-se na transcrição “Boa noite”; parênteses não foram falados. |
| class1-completion-003.mp3 | “Boa noite (ao se despedir)” | Ouve-se na transcrição “Boa noite”; parênteses não foram falados. |
| class1-completion-036.mp3 | “Boa noite (ao chegar)” | Ouve-se na transcrição “Boa noite”; parênteses não foram falados. |

## Relatório e fontes

O relatório JSON ao lado contém cada um dos 313 ficheiros, texto esperado, duração, hash do áudio original, lote e taxa de correspondência. As seis transcrições originais do serviço estão nos ficheiros `sulafat-batch-NN.txt`. As indicações entre parênteses parecem ser notas de sentido não faladas; a aprovação da omissão é do dono, não deste teste.
