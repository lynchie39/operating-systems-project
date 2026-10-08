/* ------------
     PCB.ts

     Process Control Block for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    var PCB = /** @class */ (function () {
        function PCB(pid, state, pc, ir, acc, xReg, yReg, zFlag) {
            if (pid === void 0) { pid = 0; }
            if (state === void 0) { state = "Resident"; }
            if (pc === void 0) { pc = 0; }
            if (ir === void 0) { ir = "00"; }
            if (acc === void 0) { acc = 0; }
            if (xReg === void 0) { xReg = 0; }
            if (yReg === void 0) { yReg = 0; }
            if (zFlag === void 0) { zFlag = 0; }
            this.pid = pid;
            this.state = state;
            this.pc = pc;
            this.ir = ir;
            this.acc = acc;
            this.xReg = xReg;
            this.yReg = yReg;
            this.zFlag = zFlag;
        }
        return PCB;
    }());
    TSOS.PCB = PCB;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=pcb.js.map