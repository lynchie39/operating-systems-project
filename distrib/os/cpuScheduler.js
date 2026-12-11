/* ------------
     CpuScheduler.ts

     CPU scheduling for ClynchOS.
     Supports Round Robin, First-Come First-Served,
     and non-preemptive Priority scheduling.
     ------------ */
var TSOS;
(function (TSOS) {
    class CpuScheduler {
        quantum = 6;
        cycleCount = 0;
        schedulingAlgorithm = "rr";
        constructor() {
        }
        // Count completed CPU instruction cycles.
        incrementCycleCount() {
            this.cycleCount++;
        }
        // Begin a fresh quantum whenever the dispatcher changes processes.
        resetCycleCount() {
            this.cycleCount = 0;
        }
        // Only Round Robin preempts processes when the quantum expires.
        // FCFS and Priority let the currently running process finish.
        shouldContextSwitch() {
            if (this.schedulingAlgorithm !== "rr") {
                return false;
            }
            if (_ReadyQueue == null || _ReadyQueue.getSize() === 0) {
                return false;
            }
            return this.cycleCount >= this.quantum;
        }
        // Order waiting processes by priority before dispatching.
        // Lower numeric priority values run first. Equal priorities
        // retain their original Ready Queue order.
        orderReadyQueue() {
            if (this.schedulingAlgorithm !== "priority" || _ReadyQueue == null) {
                return;
            }
            var processes = [];
            while (_ReadyQueue.getSize() > 0) {
                processes.push(_ReadyQueue.dequeue());
            }
            processes.sort(function (a, b) {
                var priorityA = a.priority;
                var priorityB = b.priority;
                if (typeof priorityA !== "number") {
                    priorityA = 10;
                }
                if (typeof priorityB !== "number") {
                    priorityB = 10;
                }
                return priorityA - priorityB;
            });
            for (var i = 0; i < processes.length; i++) {
                _ReadyQueue.enqueue(processes[i]);
            }
            if (_Kernel != null) {
                _Kernel.krnTrace("Ready Queue ordered by process priority");
            }
        }
        // Select a scheduling algorithm. Shell commands will be added in #68.
        setSchedulingAlgorithm(algorithm) {
            if (algorithm !== "rr" &&
                algorithm !== "fcfs" &&
                algorithm !== "priority") {
                return false;
            }
            this.schedulingAlgorithm = algorithm;
            this.resetCycleCount();
            if (_Kernel != null) {
                _Kernel.krnTrace("Scheduling algorithm set to " + algorithm.toUpperCase());
            }
            return true;
        }
        getSchedulingAlgorithm() {
            return this.schedulingAlgorithm;
        }
    }
    TSOS.CpuScheduler = CpuScheduler;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=cpuScheduler.js.map