import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

class CLICommand extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly cliCommand: string,
        public readonly lineNumber: number
    ) {
        super(label, vscode.TreeItemCollapsibleState.None);
        this.tooltip = `${this.cliCommand}`;
        this.description = `Linha ${lineNumber + 1}`;
        this.contextValue = 'cliCommand';
        
        // Adiciona comando para executar ao clicar
        this.command = {
            command: 'cli-runner.runCommand',
            title: 'Executar',
            arguments: [this.cliCommand, this.lineNumber]
        };
    }
}

class CLICommandProvider implements vscode.TreeDataProvider<CLICommand> {
    private _onDidChangeTreeData: vscode.EventEmitter<CLICommand | undefined | null | void> = new vscode.EventEmitter<CLICommand | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<CLICommand | undefined | null | void> = this._onDidChangeTreeData.event;

    private commands: CLICommand[] = [];

    refresh(): void {
        this.loadCommands();
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: CLICommand): vscode.TreeItem {
        return element;
    }

    getChildren(element?: CLICommand): Thenable<CLICommand[]> {
        if (!element) {
            return Promise.resolve(this.commands);
        }
        return Promise.resolve([]);
    }

    private loadCommands(): void {
        this.commands = [];
        const activeEditor = vscode.window.activeTextEditor;
        
        if (activeEditor && activeEditor.document.languageId === 'cli') {
            const text = activeEditor.document.getText();
            const lines = text.split('\n');
            
            lines.forEach((line, index) => {
                const trimmedLine = line.trim();
                if (trimmedLine && !trimmedLine.startsWith('#')) {
                    this.commands.push(new CLICommand(
                        trimmedLine.length > 50 ? trimmedLine.substring(0, 47) + '...' : trimmedLine,
                        trimmedLine,
                        index
                    ));
                }
            });
        }
    }
}

let outputChannel: vscode.OutputChannel;
let commandProvider: CLICommandProvider;

export function activate(context: vscode.ExtensionContext) {
    console.log('CLI Runner extensão ativada');

    // Criar canal de saída
    outputChannel = vscode.window.createOutputChannel('CLI Runner');

    // Registrar provider do painel lateral
    commandProvider = new CLICommandProvider();
    vscode.window.registerTreeDataProvider('cliCommands', commandProvider);

    // Comando para executar linha atual
    const runLineCommand = vscode.commands.registerCommand('cli-runner.runLine', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || editor.document.languageId !== 'cli') {
            vscode.window.showWarningMessage('Abra um arquivo .cli para executar comandos');
            return;
        }

        const position = editor.selection.active;
        const lineText = editor.document.lineAt(position.line).text.trim();
        
        if (!lineText || lineText.startsWith('#')) {
            vscode.window.showInformationMessage('Linha vazia ou comentário - nada para executar');
            return;
        }

        await executeCommand(lineText, position.line);
    });

    // Comando para executar comando específico
    const runCommandCommand = vscode.commands.registerCommand('cli-runner.runCommand', async (command: string, lineNumber: number) => {
        await executeCommand(command, lineNumber);
    });

    // Comando para atualizar lista de comandos
    const refreshCommand = vscode.commands.registerCommand('cli-runner.refreshCommands', () => {
        commandProvider.refresh();
    });

    // Atualizar comandos quando o editor ativo muda
    const onDidChangeActiveEditor = vscode.window.onDidChangeActiveTextEditor((editor) => {
        if (editor && editor.document.languageId === 'cli') {
            commandProvider.refresh();
        }
    });

    // Atualizar comandos quando o conteúdo do documento muda
    const onDidChangeDocument = vscode.workspace.onDidChangeTextDocument((event) => {
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor && 
            event.document === activeEditor.document && 
            event.document.languageId === 'cli') {
            commandProvider.refresh();
        }
    });

    context.subscriptions.push(
        runLineCommand,
        runCommandCommand,
        refreshCommand,
        onDidChangeActiveEditor,
        onDidChangeDocument,
        outputChannel
    );

    // Atualizar comandos inicialmente
    commandProvider.refresh();
}

async function executeCommand(command: string, lineNumber: number): Promise<void> {
    outputChannel.show(true);
    outputChannel.appendLine(`\n[${new Date().toLocaleTimeString()}] Executando linha ${lineNumber + 1}: ${command}`);
    outputChannel.appendLine('─'.repeat(80));

    try {
        const { stdout, stderr } = await execAsync(command, {
            cwd: vscode.workspace.rootPath || process.cwd(),
            timeout: 30000 // 30 segundos de timeout
        });

        if (stdout) {
            outputChannel.appendLine('STDOUT:');
            outputChannel.appendLine(stdout);
        }

        if (stderr) {
            outputChannel.appendLine('STDERR:');
            outputChannel.appendLine(stderr);
        }

        outputChannel.appendLine('─'.repeat(80));
        outputChannel.appendLine('✓ Comando executado com sucesso\n');
        
        vscode.window.showInformationMessage(`Comando executado com sucesso: ${command.substring(0, 30)}${command.length > 30 ? '...' : ''}`);
        
    } catch (error: any) {
        outputChannel.appendLine('ERRO:');
        outputChannel.appendLine(error.message);
        
        if (error.stdout) {
            outputChannel.appendLine('\nSTDOUT:');
            outputChannel.appendLine(error.stdout);
        }
        
        if (error.stderr) {
            outputChannel.appendLine('\nSTDERR:');
            outputChannel.appendLine(error.stderr);
        }
        
        outputChannel.appendLine('─'.repeat(80));
        outputChannel.appendLine('✗ Erro na execução do comando\n');
        
        vscode.window.showErrorMessage(`Erro ao executar comando: ${error.message}`);
    }
}

export function deactivate() {
    if (outputChannel) {
        outputChannel.dispose();
    }
}