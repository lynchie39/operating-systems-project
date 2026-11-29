/* ------------
     PCB.ts

     Process Control Block for ClynchOS.
     ------------ */

module TSOS {

    export class PCB {

        constructor(
            public pid: number = 0,
            public state: string = "Resident",

            public pc: number = 0,
            public ir: string = "00",

            public acc: number = 0,
            public xReg: number = 0,
            public yReg: number = 0,
            public zFlag: number = 0,

            public partition: number = -1,
            public base: number = 0,
            public limit: number = 255,

            public turnaroundTime: number = 0,
            public waitTime: number = 0,
            public priority: number = 10,
            public location: string = "Memory",
            public swapFile: string = null
        ) {
        }
    }
}
