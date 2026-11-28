/* ------------
     DeviceDriverDisk.ts

     Disk System Device Driver for ClynchOS.
     ------------ */

module TSOS {

    export class DeviceDriverDisk extends DeviceDriver {

        constructor() {
            super(
                null,
                null
            );

            this.driverEntry =
                this.krnDiskDriverEntry;
        }

        public krnDiskDriverEntry(): void {

            if (_Disk != null && _Disk.isAvailable) {
                this.status = "Disk driver loaded";
            } else {
                this.status = "Disk hardware unavailable";
            }
        }

        public isReady(): boolean {
            return _Disk != null &&
                   _Disk.isAvailable &&
                   this.status === "Disk driver loaded";
        }

        public readBlock(address: string): string {

            if (!this.isReady()) {
                return null;
            }

            return _Disk.readBlock(address);
        }

        public writeBlock(address: string, data: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.writeBlock(address, data);
        }

        public clearBlock(address: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.clearBlock(address);
        }

        public isFormatted(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.isFormatted();
        }

        public getAllBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getAllBlocks();
        }

        public getDirectoryBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDirectoryBlocks();
        }

        public getDataBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDataBlocks();
        }

        public format(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.format();
        }

        // Quick format clears only the allocation flag and next-block
        // pointer. The remaining 60 characters remain unchanged, allowing
        // future recovery of data that has not been overwritten.
        public quickFormat(): boolean {

            if (!this.isReady() || !this.isFormatted()) {
                return false;
            }

            var addresses = this.getAllBlocks();
            var original: string[] = [];

            // Verify every block before modifying any of them.
            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64) {
                    return false;
                }

                original.push(block);
            }

            for (var j = 0; j < addresses.length; j++) {
                var header = addresses[j] === "0:0:0" ? "1---" : "0---";
                var updated = header + original[j].substring(4);

                if (!this.writeBlock(addresses[j], updated)) {
                    // Restore blocks changed before a write failure.
                    for (var k = j - 1; k >= 0; k--) {
                        this.writeBlock(addresses[k], original[k]);
                    }
                    return false;
                }
            }

            return true;
        }

        // Directory records use four metadata characters, followed by:
        // 8 hex characters for the creation timestamp (seconds),
        // 4 hex characters for file size, and 48 for the filename.
        // The first four block characters hold allocation and link metadata.
        private encodeFileName(filename: string): string {

            var encoded = "";

            for (var i = 0; i < filename.length; i++) {
                var hex = filename.charCodeAt(i).toString(16).toUpperCase();
                encoded += (hex.length < 2 ? "0" : "") + hex;
            }

            while (encoded.length < 48) {
                encoded += "0";
            }

            return encoded;
        }

        private decodeFileName(block: string): string {

            if (block == null || block.length !== 64 || block.charAt(0) !== "1") {
                return null;
            }

            var filename = "";

            for (var i = 16; i < 64; i += 2) {
                var byte = block.substring(i, i + 2);

                if (byte === "00") {
                    break;
                }

                var value = parseInt(byte, 16);

                if (isNaN(value)) {
                    return null;
                }

                filename += String.fromCharCode(value);
            }

            return filename;
        }

        // Return the directory block address for a filename, if it exists.
        public findFile(filename: string): string {

            if (!this.isReady() || !this.isFormatted()) {
                return null;
            }

            var addresses = this.getDirectoryBlocks();

            for (var i = 0; i < addresses.length; i++) {
                var data = this.readBlock(addresses[i]);

                if (this.decodeFileName(data) === filename) {
                    return addresses[i];
                }
            }

            return null;
        }

        // Create an empty file using one available directory block.
        // Data blocks will be allocated when write is implemented.
        public createFile(filename: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(filename)) {
                return "invalid-name";
            }

            if (this.findFile(filename) !== null) {
                return "duplicate";
            }

            var addresses = this.getDirectoryBlocks();
            var freeAddress: string = null;

            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64) {
                    return "disk-error";
                }

                if (block.charAt(0) === "0") {
                    freeAddress = addresses[i];
                    break;
                }
            }

            if (freeAddress === null) {
                return "directory-full";
            }

            var timestamp = Math.floor(Date.now() / 1000).toString(16).toUpperCase();
            timestamp = ("00000000" + timestamp).slice(-8);

            var directoryEntry = "1---" + timestamp + "0000" + this.encodeFileName(filename);

            if (!this.writeBlock(freeAddress, directoryEntry)) {
                return "disk-error";
            }

            return "created";
        }

        // List active directory entries. Hidden files begin with a period.
        // Directory layout: allocation/link (4), created (8 hex),
        // size (4 hex), filename (48 hex).
        public listFiles(includeHidden: boolean = false): {
            status: string;
            files: { name: string; size: number; created: Date }[];
        } {

            var files: { name: string; size: number; created: Date }[] = [];

            if (!this.isReady()) {
                return { status: "driver-unavailable", files: files };
            }

            if (!this.isFormatted()) {
                return { status: "unformatted", files: files };
            }

            var addresses = this.getDirectoryBlocks();

            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64) {
                    return { status: "disk-error", files: [] };
                }

                if (block.charAt(0) === "0") {
                    continue;
                }

                if (block.charAt(0) !== "1") {
                    return { status: "disk-error", files: [] };
                }

                var name = this.decodeFileName(block);
                var timestampHex = block.substring(4, 12);
                var sizeHex = block.substring(12, 16);

                if (name === null || name.length === 0 ||
                    !/^[0-9A-Fa-f]{8}$/.test(timestampHex) ||
                    !/^[0-9A-Fa-f]{4}$/.test(sizeHex)) {
                    return { status: "disk-error", files: [] };
                }

                if (!includeHidden && name.charAt(0) === ".") {
                    continue;
                }

                files.push({
                    name: name,
                    size: parseInt(sizeHex, 16),
                    created: new Date(parseInt(timestampHex, 16) * 1000)
                });
            }

            return { status: "success", files: files };
        }

        // Read a file by following its linked data blocks.
        // Each data block stores up to 30 bytes as 60 hex characters.
        public readFile(filename: string): { status: string; content: string } {

            if (!this.isReady()) {
                return { status: "driver-unavailable", content: "" };
            }

            if (!this.isFormatted()) {
                return { status: "unformatted", content: "" };
            }

            var directoryAddress = this.findFile(filename);

            if (directoryAddress === null) {
                return { status: "not-found", content: "" };
            }

            var directoryBlock = this.readBlock(directoryAddress);

            if (directoryBlock === null || directoryBlock.length !== 64) {
                return { status: "disk-error", content: "" };
            }

            var sizeHex = directoryBlock.substring(12, 16);

            if (!/^[0-9A-Fa-f]{4}$/.test(sizeHex)) {
                return { status: "disk-error", content: "" };
            }

            var remaining = parseInt(sizeHex, 16);
            var pointer = directoryBlock.substring(1, 4);

            if (remaining === 0) {
                return pointer === "---"
                    ? { status: "success", content: "" }
                    : { status: "disk-error", content: "" };
            }

            var content = "";
            var visited: { [address: string]: boolean } = {};

            while (remaining > 0) {

                // Pointers store three TSB digits, e.g. 100 = 1:0:0.
                if (!/^[1-3][0-7][0-7]$/.test(pointer)) {
                    return { status: "disk-error", content: "" };
                }

                var address = pointer.charAt(0) + ":" +
                              pointer.charAt(1) + ":" +
                              pointer.charAt(2);

                if (visited[address]) {
                    return { status: "disk-error", content: "" };
                }

                visited[address] = true;

                var block = this.readBlock(address);

                if (block === null || block.length !== 64 ||
                    block.charAt(0) !== "1") {
                    return { status: "disk-error", content: "" };
                }

                var bytesToRead = Math.min(remaining, 30);
                var encodedData = block.substring(4, 4 + bytesToRead * 2);

                if (!/^[0-9A-Fa-f]*$/.test(encodedData)) {
                    return { status: "disk-error", content: "" };
                }

                for (var i = 0; i < bytesToRead * 2; i += 2) {
                    content += String.fromCharCode(
                        parseInt(encodedData.substring(i, i + 2), 16)
                    );
                }

                remaining -= bytesToRead;
                pointer = block.substring(1, 4);
            }

            if (pointer !== "---") {
                return { status: "disk-error", content: "" };
            }

            return { status: "success", content: content };
        }

        // Delete a file and free every block in its data chain.
        // Keep the old bytes as tombstones for future recovery tools.
        public deleteFile(filename: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            var directoryAddress = this.findFile(filename);

            if (directoryAddress === null) {
                return "not-found";
            }

            var directoryBlock = this.readBlock(directoryAddress);

            if (directoryBlock === null || directoryBlock.length !== 64 ||
                directoryBlock.charAt(0) !== "1") {
                return "disk-error";
            }

            var sizeHex = directoryBlock.substring(12, 16);

            if (!/^[0-9A-Fa-f]{4}$/.test(sizeHex)) {
                return "disk-error";
            }

            var remaining = parseInt(sizeHex, 16);
            var pointer = directoryBlock.substring(1, 4);
            var addresses: string[] = [];
            var blocks: string[] = [];
            var visited: { [address: string]: boolean } = {};

            // Validate the entire chain before modifying any blocks.
            while (remaining > 0) {

                if (!/^[1-3][0-7][0-7]$/.test(pointer)) {
                    return "disk-error";
                }

                var address = pointer.charAt(0) + ":" +
                              pointer.charAt(1) + ":" +
                              pointer.charAt(2);

                if (visited[address]) {
                    return "disk-error";
                }

                visited[address] = true;

                var block = this.readBlock(address);

                if (block === null || block.length !== 64 ||
                    block.charAt(0) !== "1") {
                    return "disk-error";
                }

                addresses.push(address);
                blocks.push(block);
                remaining -= Math.min(remaining, 30);
                pointer = block.substring(1, 4);
            }

            if (pointer !== "---") {
                return "disk-error";
            }

            // Mark data blocks free, retaining their contents and links.
            for (var i = 0; i < addresses.length; i++) {
                if (!this.writeBlock(addresses[i], "0" + blocks[i].substring(1))) {
                    // Best-effort rollback if storage rejects a write.
                    for (var j = 0; j < i; j++) {
                        this.writeBlock(addresses[j], blocks[j]);
                    }
                    return "disk-error";
                }
            }

            // Hide the directory entry from normal file lookups.
            if (!this.writeBlock(directoryAddress,
                "0" + directoryBlock.substring(1))) {
                for (var k = 0; k < addresses.length; k++) {
                    this.writeBlock(addresses[k], blocks[k]);
                }
                return "disk-error";
            }

            return "deleted";
        }

        // Write a file as linked 30-byte data blocks.
        // Build a fresh chain before replacing the existing file,
        // so an out-of-space error will not destroy the old contents.
        public writeFile(filename: string, content: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            var directoryAddress = this.findFile(filename);

            if (directoryAddress === null) {
                return "not-found";
            }

            // This version of the file system stores ASCII bytes.
            if (typeof content !== "string" || !/^[\x00-\x7F]*$/.test(content)) {
                return "invalid-data";
            }

            var directoryBlock = this.readBlock(directoryAddress);

            if (directoryBlock === null || directoryBlock.length !== 64) {
                return "disk-error";
            }

            // Verify and remember the old chain before changing anything.
            var oldSizeHex = directoryBlock.substring(12, 16);

            if (!/^[0-9A-Fa-f]{4}$/.test(oldSizeHex)) {
                return "disk-error";
            }

            var oldRemaining = parseInt(oldSizeHex, 16);
            var oldPointer = directoryBlock.substring(1, 4);
            var oldAddresses: string[] = [];
            var visited: { [address: string]: boolean } = {};

            while (oldRemaining > 0) {

                if (!/^[1-3][0-7][0-7]$/.test(oldPointer)) {
                    return "disk-error";
                }

                var oldAddress = oldPointer.charAt(0) + ":" +
                                 oldPointer.charAt(1) + ":" +
                                 oldPointer.charAt(2);

                if (visited[oldAddress]) {
                    return "disk-error";
                }

                visited[oldAddress] = true;
                var oldBlock = this.readBlock(oldAddress);

                if (oldBlock === null || oldBlock.length !== 64 ||
                    oldBlock.charAt(0) !== "1") {
                    return "disk-error";
                }

                oldAddresses.push(oldAddress);
                oldRemaining -= Math.min(oldRemaining, 30);
                oldPointer = oldBlock.substring(1, 4);
            }

            if (oldPointer !== "---") {
                return "disk-error";
            }

            var requiredBlocks = Math.ceil(content.length / 30);
            var freeAddresses: string[] = [];
            var addresses = this.getDataBlocks();

            for (var i = 0; i < addresses.length &&
                 freeAddresses.length < requiredBlocks; i++) {

                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64 ||
                    (block.charAt(0) !== "0" && block.charAt(0) !== "1")) {
                    return "disk-error";
                }

                if (block.charAt(0) === "0") {
                    freeAddresses.push(addresses[i]);
                }
            }

            if (freeAddresses.length < requiredBlocks) {
                return "disk-full";
            }

            var writtenAddresses: string[] = [];

            for (var j = 0; j < freeAddresses.length; j++) {

                var chunk = content.substring(j * 30, (j + 1) * 30);
                var hexData = "";

                for (var k = 0; k < chunk.length; k++) {
                    var hex = chunk.charCodeAt(k).toString(16).toUpperCase();
                    hexData += (hex.length < 2 ? "0" : "") + hex;
                }

                while (hexData.length < 60) {
                    hexData += "0";
                }

                var nextPointer = j + 1 < freeAddresses.length
                    ? freeAddresses[j + 1].replace(/:/g, "")
                    : "---";

                var dataBlock = "1" + nextPointer + hexData;

                if (!this.writeBlock(freeAddresses[j], dataBlock)) {
                    for (var x = 0; x < writtenAddresses.length; x++) {
                        this.writeBlock(writtenAddresses[x], _Disk.createEmptyBlock());
                    }
                    return "disk-error";
                }

                writtenAddresses.push(freeAddresses[j]);
            }

            var firstPointer = freeAddresses.length > 0
                ? freeAddresses[0].replace(/:/g, "")
                : "---";
            var sizeHex = ("0000" + content.length.toString(16).toUpperCase()).slice(-4);
            var newDirectoryBlock = "1" + firstPointer +
                directoryBlock.substring(4, 12) + sizeHex +
                directoryBlock.substring(16);

            if (!this.writeBlock(directoryAddress, newDirectoryBlock)) {
                for (var y = 0; y < writtenAddresses.length; y++) {
                    this.writeBlock(writtenAddresses[y], _Disk.createEmptyBlock());
                }
                return "disk-error";
            }

            // The directory now points to the new data; release the old chain.
            for (var z = 0; z < oldAddresses.length; z++) {
                if (!this.writeBlock(oldAddresses[z], _Disk.createEmptyBlock())) {
                    return "disk-error";
                }
            }

            return "written";
        }
        // Copy a file into a new, independent directory entry and data chain.
        public copyFile(source: string, destination: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            if (this.findFile(source) === null) {
                return "not-found";
            }

            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(destination)) {
                return "invalid-name";
            }

            if (this.findFile(destination) !== null) {
                return "duplicate";
            }

            // Read the source before allocating anything on disk.
            var original = this.readFile(source);

            if (original.status !== "success") {
                return original.status;
            }

            var created = this.createFile(destination);

            if (created !== "created") {
                return created;
            }

            var written = this.writeFile(destination, original.content);

            if (written !== "written") {
                // A failed copy must not leave a partial destination file.
                this.deleteFile(destination);
                return written;
            }

            return "copied";
        }

        // Rename a file by updating its directory entry only.
        // Preserve the data-block chain, file size, and creation time.
        public renameFile(source: string, destination: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            var address = this.findFile(source);

            if (address === null) {
                return "not-found";
            }

            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(destination)) {
                return "invalid-name";
            }

            if (this.findFile(destination) !== null) {
                return "duplicate";
            }

            var entry = this.readBlock(address);

            if (entry === null || entry.length !== 64 ||
                entry.charAt(0) !== "1") {
                return "disk-error";
            }

            // The first 16 characters contain allocation, pointer,
            // original creation date, and file size.
            var renamed = entry.substring(0, 16) +
                          this.encodeFileName(destination);

            return this.writeBlock(address, renamed)
                ? "renamed" : "disk-error";
        }

    }
}
