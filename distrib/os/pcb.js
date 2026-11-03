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
        constructor(pid = 0, state = "Resident", pc = 0, ir = "00", acc = 0, xReg = 0, yReg = 0, zFlag = 0) {
            this.pid = pid;
            this.state = state;
            this.pc = pc;
            this.ir = ir;
            this.acc = acc;
            this.xReg = xReg;
            this.yReg = yReg;
            this.zFlag = zFlag;
        }
    }
    TSOS.PCB = PCB;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=pcb.js.map