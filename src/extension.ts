import * as vscode from 'vscode';
import { ParameterizedLanguageServer, VSCodeUriResolverServer, LanguageParameter } from '@usethesource/rascal-vscode-dsl-lsp-server';
import { join } from 'path';

export function activate(context: vscode.ExtensionContext) {

    // 1. Setup the Path to your "Fat Jar"
    const jarFsPath = context.asAbsolutePath(join('assets', 'jars', 'smarthome-lsp.jar')).replace(/\\/g, '/');
    const smarthomeLSPJar = `|jar+file://${jarFsPath}!/|`;
    // 2. Define the Language Parameters for Rascal
    console.log(smarthomeLSPJar);
    const language = <LanguageParameter>{
        pathConfig: `pathConfig(srcs=[${smarthomeLSPJar}], libs=[|lib://rascal/|, |lib://rascal-lsp/|])`,
        name: "SmartHome",
        extensions: ["smarthome"],
        mainModule: "main::rascal::LanguageServer",
        mainFunction: "smarthomeServices" // This matches your set[LanguageService] function
    };

    // 3. Initialize the Virtual File System and the Language Server
    const vfs = new VSCodeUriResolverServer(false);
    const lsp = new ParameterizedLanguageServer(
        context,
        vfs,
        calcJarPath(context),
        true,
        "smarthome",   // vscode language ID
        "SmartHome",   // vscode language Title
        language
    );

    let runCommand = vscode.commands.registerCommand('smarthome.runTerminal', (filePath: string) => {
        // Resolve the absolute path to the JAR for the terminal command
        const engineJar = context.asAbsolutePath(join('assets', 'jars', 'smarthome-lsp.jar'));
        
        // Create/Find a terminal called "SmartHome Engine"
        const terminal = vscode.window.createTerminal("SmartHome Engine");
        terminal.show();

        // Send the command to the terminal: java -jar "path/to/jar" "path/to/script"
        terminal.sendText(`java -jar "${engineJar}" "${filePath}"`);
    });

    // 5. Cleanup: Add both the LSP and the Command to subscriptions
    context.subscriptions.push(lsp);
    context.subscriptions.push(runCommand);
}

function calcJarPath(context: vscode.ExtensionContext) {
    return context.asAbsolutePath(join('.', 'dist', 'rascal-lsp'));
}

export function deactivate() {}