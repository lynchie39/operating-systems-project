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
const APP_NAME: string = "ClynchOS";   // 'cause Bob and I were at a loss for a better name.
const APP_VERSION: string = "1.0";      // What did you expect?

const CPU_CLOCK_INTERVAL: number = 100; // This is in ms (milliseconds) so 1000 = 1 second.

const TIMER_IRQ: number = 0;            // Pages 23 (timer), 9 (interrupts), and 561 (interrupt priority).
                                        // NOTE: The timer is different from hardware/host clock pulses. Don't confuse these.

const KEYBOARD_IRQ: number = 1;

// Software interrupt used for process context switching.
const CONTEXT_SWITCH_IRQ: number = 2;


//
// Global Variables
// TODO: Make a global object and use that instead of the "_" naming convention in the global namespace.
//

var _CPU: TSOS.Cpu;

var _OSclock: number = 0;

var _Mode: number = 0;                  // 0 = Kernel Mode, 1 = User Mode.

var _Canvas: HTMLCanvasElement;

var _DrawingContext: any;

var _DefaultFontFamily: string = "sans";

var _DefaultFontSize: number = 13;

var _FontHeightMargin: number = 4;

var _Trace: boolean = true;


// The OS Kernel and its queues.
var _Kernel: TSOS.Kernel;

var _KernelInterruptQueue: TSOS.Queue = null;

var _KernelInputQueue: TSOS.Queue = null;

var _KernelBuffers = null;


// Standard input and output.
var _StdIn: TSOS.Console = null;

var _StdOut: TSOS.Console = null;


// UI.
var _Console: TSOS.Console;

var _OsShell: TSOS.Shell;


// Status message.
var _StatusMessage: string = "";


// At least this OS is not trying to kill you. (Yet.)
var _SarcasticMode: boolean = false;


// MEMORY STUFFFF
var _Memory: TSOS.Memory;

var _MemoryAccessor: TSOS.MemoryAccessor;

var _MemoryManager: TSOS.MemoryManager;

// Disk hardware.
var _Disk: TSOS.Disk = null;


// Process management.
var _NextPID: number = 0;


// Currently executing / selected PCB.
var _CurrentPCB: TSOS.PCB = null;


// Part Three:
// Keep all loaded processes instead of replacing the previous PCB.
var _ResidentList: TSOS.PCB[] = [];


// Processes waiting to run.
var _ReadyQueue: TSOS.Queue = null;


// Scheduler.
var _CpuScheduler: TSOS.CpuScheduler = null;


// Dispatcher.
var _Dispatcher: TSOS.Dispatcher = null;


// #27 Single-step execution.
var _SingleStep: boolean = false;

var _NextStep: boolean = false;


// Global Device Driver Objects - page 12.
var _krnKeyboardDriver: TSOS.DeviceDriverKeyboard = null;

var _krnDiskDriver: TSOS.DeviceDriverDisk = null;

var _hardwareClockID: number = null;


// For testing (and enrichment)...
var Glados: any = null;

var _GLaDOS: any = null;


var onDocumentLoad = function() {

    TSOS.Control.hostInit();
};