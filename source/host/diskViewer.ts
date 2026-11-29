/* ------------
     DiskViewer.ts

     Host-side disk system viewer for ClynchOS.
     Displays raw disk blocks without modifying their contents.
     ------------ */

module TSOS {

    export class DiskViewer {

        private static container: HTMLElement = null;
        private static tableBody: HTMLTableSectionElement = null;
        private static summary: HTMLElement = null;
        private static previousSnapshot: string = null;

        public static init(): void {

            if (this.container !== null) {
                return;
            }

            var parent = document.getElementById("divMain");

            if (parent === null) {
                return;
            }

            var section = document.createElement("section");
            section.id = "divDiskViewer";
            section.style.margin = "20px 4px 24px 520px";
            section.style.maxWidth = "900px";

            var heading = document.createElement("h2");
            heading.textContent = "Disk System";
            section.appendChild(heading);

            var summary = document.createElement("p");
            summary.textContent = "Disk driver not initialized.";
            section.appendChild(summary);

            var scroll = document.createElement("div");
            scroll.style.maxHeight = "360px";
            scroll.style.overflow = "auto";
            scroll.style.border = "1px solid #888";
            scroll.style.backgroundColor = "#f7f7f7";

            var table = document.createElement("table");
            table.style.borderCollapse = "collapse";
            table.style.fontFamily = "monospace";
            table.style.fontSize = "12px";
            table.style.width = "100%";

            var header = document.createElement("thead");
            var headings = ["TSB", "Used", "Next", "Data (60 chars)"];
            var headerRow = document.createElement("tr");

            for (var i = 0; i < headings.length; i++) {
                var th = document.createElement("th");
                th.textContent = headings[i];
                th.style.padding = "5px";
                th.style.border = "1px solid #999";
                th.style.backgroundColor = "#ddd";
                th.style.position = "sticky";
                th.style.top = "0";
                headerRow.appendChild(th);
            }

            header.appendChild(headerRow);
            table.appendChild(header);

            var body = document.createElement("tbody");
            table.appendChild(body);
            scroll.appendChild(table);
            section.appendChild(scroll);
            parent.appendChild(section);

            this.container = section;
            this.tableBody = body;
            this.summary = summary;

            // Check for changes periodically, including writes performed
            // by formatting and the disk maintenance commands.
            this.refresh();
            setInterval(function () {
                TSOS.DiskViewer.refresh();
            }, 400);
        }

        public static refresh(): void {

            if (this.tableBody === null || this.summary === null) {
                return;
            }

            if (_krnDiskDriver === null || !_krnDiskDriver.isReady()) {
                this.summary.textContent = "Disk driver not initialized.";
                return;
            }

            var addresses = _krnDiskDriver.getAllBlocks();
            var records: string[] = [];
            var inUse = 0;

            for (var i = 0; i < addresses.length; i++) {
                var record = _krnDiskDriver.readBlock(addresses[i]);
                records.push(record === null ? "" : record);

                if (record !== null && record.charAt(0) === "1") {
                    inUse++;
                }
            }

            var formatted = _krnDiskDriver.isFormatted();
            var snapshot = (formatted ? "1" : "0") + "|" + records.join("|");

            if (snapshot === this.previousSnapshot) {
                return;
            }

            this.previousSnapshot = snapshot;
            this.summary.textContent =
                (formatted ? "Formatted" : "Not formatted") +
                " | " + addresses.length + " blocks" +
                " | " + inUse + " allocated" +
                " | " + (addresses.length - inUse) + " free";

            // Rebuild only when the disk changes. textContent ensures disk
            // data cannot be interpreted as HTML or JavaScript.
            while (this.tableBody.firstChild !== null) {
                this.tableBody.removeChild(this.tableBody.firstChild);
            }

            var fragment = document.createDocumentFragment();

            for (var j = 0; j < addresses.length; j++) {
                var value = records[j];
                var row = document.createElement("tr");
                var columns = [
                    addresses[j],
                    value.length >= 4 ? value.charAt(0) : "-",
                    value.length >= 4 ? value.substring(1, 4) : "---",
                    value.length >= 4 ? value.substring(4) : "(uninitialized)"
                ];

                if (value.charAt(0) === "1") {
                    row.style.backgroundColor = "#e0f2e5";
                }

                for (var c = 0; c < columns.length; c++) {
                    var cell = document.createElement("td");
                    cell.textContent = columns[c];
                    cell.style.border = "1px solid #ccc";
                    cell.style.padding = "3px 5px";
                    cell.style.whiteSpace = "nowrap";
                    row.appendChild(cell);
                }

                fragment.appendChild(row);
            }

            this.tableBody.appendChild(fragment);
        }
    }
}

// Create the viewer after the ClynchOS page has loaded.
window.addEventListener("load", function () {
    TSOS.DiskViewer.init();
});
