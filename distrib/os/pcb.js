/* ------------
     PCB.ts

     Process Control Block for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    class PCB {
        pid;
        state;
        pc;
        ir;
        acc;
        xReg;
        yReg;
        zFlag;
        partition;
        base;
        limit;
        turnaroundTime;
        waitTime;
        priority;
        location;
        swapFile;
        constructor(pid = 0, state = "Resident", pc = 0, ir = "00", acc = 0, xReg = 0, yReg = 0, zFlag = 0, partition = -1, base = 0, limit = 255, turnaroundTime = 0, waitTime = 0, priority = 10, location = "Memory", swapFile = null) {
            this.pid = pid;
            this.state = state;
            this.pc = pc;
            this.ir = ir;
            this.acc = acc;
            this.xReg = xReg;
            this.yReg = yReg;
            this.zFlag = zFlag;
            this.partition = partition;
            this.base = base;
            this.limit = limit;
            this.turnaroundTime = turnaroundTime;
            this.waitTime = waitTime;
            this.priority = priority;
            this.location = location;
            this.swapFile = swapFile;
        }
    }
    TSOS.PCB = PCB;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=pcb.js.map