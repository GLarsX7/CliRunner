# CLI Runner - Extensão VS Code

Uma extensão do VS Code para executar comandos CLI a partir de arquivos `.cli` com interface gráfica.

## Funcionalidades

- ✅ Reconhece arquivos com extensão `.cli` como uma linguagem específica
- ✅ Syntax highlighting básico para arquivos `.cli`
- ✅ Painel lateral "CLI Commands" que mostra todos os comandos do arquivo
- ✅ Botões individuais para executar cada comando
- ✅ Menu de contexto "Executar linha atual" (clique direito)
- ✅ Canal de saída dedicado mostrando resultados dos comandos
- ✅ Suporte a comentários (linhas iniciadas com `#`)
- ✅ Atualização automática da lista de comandos

## Como usar

1. Crie um arquivo com extensão `.cli`
2. Adicione comandos CLI, um por linha
3. Use `#` para comentários
4. Abra o painel lateral "CLI Runner"
5. Clique nos comandos para executá-los
6. Ou use botão direito > "Executar linha atual"

### Exemplo de arquivo .cli:

```cli
# Comandos de exemplo
ls -la
pwd
git status
echo "Hello World!"
```

## Instalação para Desenvolvimento

### Pré-requisitos
- Node.js (versão 16 ou superior)
- VS Code
- `npm` ou `yarn`

### Passos de instalação:

1. **Clone ou crie a estrutura do projeto:**
```bash
mkdir cli-runner-extension
cd cli-runner-extension
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Compile o código TypeScript:**
```bash
npm run compile
```

4. **Execute no modo de desenvolvimento:**
   - Abra a pasta no VS Code
   - Pressione `F5` ou use `Run > Start Debugging`
   - Uma nova janela do VS Code será aberta com a extensão carregada

### Instalação da extensão compilada:

1. **Instale o VSCE (se não tiver):**
```bash
npm install -g vsce
```

2. **Gere o arquivo .vsix:**
```bash
vsce package
```

3. **Instale a extensão:**
```bash
code --install-extension cli-runner-1.0.0.vsix
```

## Estrutura do Projeto

```
cli-runner/
├── .vscode/
│   └── launch.json          # Configuração para debug
├── src/
│   └── extension.ts         # Código principal da extensão
├── syntaxes/
│   └── cli.tmLanguage.json  # Definições de syntax highlighting
├── package.json             # Manifesto da extensão
├── tsconfig.json           # Configuração TypeScript
├── language-configuration.json  # Configuração da linguagem
├── example.cli             # Arquivo de exemplo
└── README.md               # Este arquivo
```

## Scripts disponíveis

- `npm run compile`: Compila o código TypeScript
- `npm run watch`: Compila e observa mudanças
- `vsce package`: Gera arquivo .vsix para distribuição

## Funcionalidades técnicas

### Comandos registrados:
- `cli-runner.runLine`: Executa a linha atual
- `cli-runner.runCommand`: Executa comando específico  
- `cli-runner.refreshCommands`: Atualiza lista de comandos

### Contribuições no package.json:
- Linguagem customizada `.cli`
- ViewContainer no Activity Bar
- TreeView para listar comandos
- Menu de contexto no editor
- Syntax highlighting básico

### API VS Code utilizada:
- `vscode.TreeDataProvider`: Para o painel lateral
- `vscode.OutputChannel`: Para mostrar resultados
- `vscode.commands`: Para registrar comandos
- `child_process.exec`: Para executar comandos do sistema

## Limitações e considerações

- Timeout de 30 segundos para execução de comandos
- Comandos executados no diretório raiz do workspace
- Suporte básico a syntax highlighting
- Sem validação de comandos antes da execução

## Desenvolvimento futuro

- [ ] Histórico de execuções
- [ ] Configuração de timeout customizável  
- [ ] Suporte a variáveis de ambiente
- [ ] Templates de comandos
- [ ] Integração com diferentes shells
- [ ] Syntax highlighting mais avançado