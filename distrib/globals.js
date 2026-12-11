/* ------------
   Globals.ts

   Global CONSTANTS and _Variables.
   (Global over both the OS and Hardware Simulation / Host.)

   This code references page numbers in our text book:
   Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
   ------------ */
//
// Global CONSTANTS (TypeScript 1.5 introduced const. Very cool.)
//
const APP_NAME = "ClynchOS"; // 'cause Bob and I were at a loss for a better name.
const APP_VERSION = "1.0"; // What did you expect?
const CPU_CLOCK_INTERVAL = 100; // This is in ms (milliseconds) so 1000 = 1 second.
const TIMER_IRQ = 0; // Pages 23 (timer), 9 (interrupts), and 561 (interrupt priority).
// NOTE: The timer is different from hardware/host clock pulses. Don't confuse these.
const KEYBOARD_IRQ = 1;
// Software interrupt used for process context switching.
const CONTEXT_SWITCH_IRQ = 2;
//
// Global Variables
// TODO: Make a global object and use that instead of the "_" naming convention in the global namespace.
//
var _CPU;
var _OSclock = 0;
var _Mode = 0; // 0 = Kernel Mode, 1 = User Mode.
var _Canvas;
var _DrawingContext;
var _DefaultFontFamily = "sans";
var _DefaultFontSize = 13;
var _FontHeightMargin = 4;
var _Trace = true;
// The OS Kernel and its queues.
var _Kernel;
var _KernelInterruptQueue = null;
var _KernelInputQueue = null;
var _KernelBuffers = null;
// Standard input and output.
var _StdIn = null;
var _StdOut = null;
// UI.
var _Console;
var _OsShell;
// Status message.
var _StatusMessage = "";
// At least this OS is not trying to kill you. (Yet.)
var _SarcasticMode = false;
// MEMORY STUFFFF
var _Memory;
var _MemoryAccessor;
var _MemoryManager;
// Disk hardware.
var _Disk = null;
// Process management.
var _NextPID = 0;
// Currently executing / selected PCB.
var _CurrentPCB = null;
// Part Three:
// Keep all loaded processes instead of replacing the previous PCB.
var _ResidentList = [];
// Processes waiting to run.
var _ReadyQueue = null;
// Scheduler.
var _CpuScheduler = null;
// Dispatcher.
var _Dispatcher = null;
// #27 Single-step execution.
var _SingleStep = false;
var _NextStep = false;
// Global Device Driver Objects - page 12.
var _krnKeyboardDriver = null;
var _krnDiskDriver = null;
var _hardwareClockID = null;
// For testing (and enrichment)...
var Glados = null;
var _GLaDOS = null;
var onDocumentLoad = function () {
    TSOS.Control.hostInit();
};
//# sourceMappingURL=globals.js.map