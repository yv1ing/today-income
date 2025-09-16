import * as vscode from 'vscode';


let monthlyIncome: number = 10000;
let currencyUnit: string = '¥';
let workDays: number = 22;
let workStartTime: string = '09:00';
let workEndTime: string = '18:00';

let statusBarItem: vscode.StatusBarItem;

function parseTime(time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const currentDate = new Date();
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), hours, minutes, 0, 0);
}

function calculateWorkSecondsToday(startTime: Date, currentDate: Date): number {
    return Math.max((currentDate.getTime() - startTime.getTime()) / 1000, 0);
}

function calculateTotalWorkSecondsInMonth(): number {
    const startTime = parseTime(workStartTime);
    const endTime = parseTime(workEndTime);
    const workSecondsPerDay = (endTime.getTime() - startTime.getTime()) / 1000;
    return workSecondsPerDay * workDays;
}

function updateIncome() {
    const currentDate = new Date();

    const startTime = parseTime(workStartTime);
    const endTime = parseTime(workEndTime);

    if (currentDate.getTime() > endTime.getTime()) {
        statusBarItem.text = `Today's income: ${currencyUnit}${(monthlyIncome / workDays).toFixed(2)}`;
        return;
    }

    const totalWorkSecondsToday = calculateWorkSecondsToday(startTime, currentDate);
    const totalWorkSecondsInMonth = calculateTotalWorkSecondsInMonth();
    const perSecondIncome = monthlyIncome / totalWorkSecondsInMonth;
    const currentIncome = perSecondIncome * totalWorkSecondsToday;

    statusBarItem.text = `Today's income: ${currencyUnit}${currentIncome.toFixed(2)}`;
}

export function activate(context: vscode.ExtensionContext) {
    const configuration = vscode.workspace.getConfiguration('todayIncome');
    monthlyIncome = configuration.get('monthlyIncome') || 10000;
    currencyUnit = configuration.get('currencyUnit') || '¥';
    workDays = configuration.get('workDays') || 22;
    workStartTime = configuration.get('workStartTime') || '09:00';
    workEndTime = configuration.get('workEndTime') || '18:00';

    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
    statusBarItem.text = `Today's income: ${currencyUnit}0`;
    statusBarItem.show();

    context.subscriptions.push(statusBarItem);

    vscode.workspace.onDidChangeConfiguration((event) => {
        if (
            event.affectsConfiguration('todayIncome.monthlyIncome') ||
            event.affectsConfiguration('todayIncome.currencyUnit') ||
            event.affectsConfiguration('todayIncome.workDays') ||
            event.affectsConfiguration('todayIncome.workStartTime') ||
            event.affectsConfiguration('todayIncome.workEndTime')
        ) {
            const updatedConfig = vscode.workspace.getConfiguration('todayIncome');

            monthlyIncome = updatedConfig.get('monthlyIncome') || 10000;
            workDays = updatedConfig.get('workDays') || 22;
            workStartTime = updatedConfig.get('workStartTime') || '09:00';
            workEndTime = updatedConfig.get('workEndTime') || '18:00';
            currencyUnit = updatedConfig.get('currencyUnit') || '¥';
            updateIncome();
        }
    });

    updateIncome();
    setInterval(updateIncome, 1000);
}

export function deactivate() { }
