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

        // Active hard links share the same first data block.
        // An unlinked empty file uses "---", so it is not a hard-link group.
        private getLinkedEntries(pointer: string): string[] {

            var result: string[] = [];

            if (pointer === "---") {
                return result;
            }

            var addresses = this.getDirectoryBlocks();

            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64) {
                    return null;
                }

                if (block.charAt(0) === "1" &&
                    block.substring(1, 4) === pointer) {
                    result.push(addresses[i]);
                }
            }

            return result;
        }

        // Create an additional filename for the same file data.
        public linkFile(source: string, destination: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            var sourceAddress = this.findFile(source);

            if (sourceAddress === null) {
                return "not-found";
            }

            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(destination)) {
                return "invalid-name";
            }

            if (this.findFile(destination) !== null) {
                return "duplicate";
            }

            var sourceBlock = this.readBlock(sourceAddress);

            if (sourceBlock === null || sourceBlock.length !== 64) {
                return "disk-error";
            }

            // Validate the existing file chain before creating a link.
            if (this.readFile(source).status !== "success") {
                return "disk-error";
            }

            var pointer = sourceBlock.substring(1, 4);
            var size = parseInt(sourceBlock.substring(12, 16), 16);
            var emptyAddress: string = null;

            // Give empty hard-linked files a shared zero-byte sentinel block.
            // This distinguishes their group from unrelated empty files.
            if (size === 0 && pointer === "---") {
                var dataAddresses = this.getDataBlocks();

                for (var i = 0; i < dataAddresses.length; i++) {
                    var freeBlock = this.readBlock(dataAddresses[i]);

                    if (freeBlock === null || freeBlock.length !== 64) {
                        return "disk-error";
                    }

                    if (freeBlock.charAt(0) === "0") {
                        emptyAddress = dataAddresses[i];
                        break;
                    }
                }

                if (emptyAddress === null) {
                    return "disk-full";
                }
            }

            var created = this.createFile(destination);

            if (created !== "created") {
                return created;
            }

            var destinationAddress = this.findFile(destination);
            var destinationBlock = this.readBlock(destinationAddress);

            if (destinationBlock === null || destinationBlock.length !== 64) {
                this.deleteFile(destination);
                return "disk-error";
            }

            if (emptyAddress !== null) {
                pointer = emptyAddress.replace(/:/g, "");

                if (!this.writeBlock(emptyAddress,
                    "1---" + _Disk.createEmptyBlock().substring(4))) {
                    this.deleteFile(destination);
                    return "disk-error";
                }

                if (!this.writeBlock(sourceAddress,
                    "1" + pointer + sourceBlock.substring(4))) {
                    this.writeBlock(emptyAddress, _Disk.createEmptyBlock());
                    this.deleteFile(destination);
                    return "disk-error";
                }
            }

            var linked = "1" + pointer +
                destinationBlock.substring(4, 12) +
                sourceBlock.substring(12, 16) +
                destinationBlock.substring(16);

            if (!this.writeBlock(destinationAddress, linked)) {
                if (emptyAddress !== null) {
                    this.writeBlock(sourceAddress, sourceBlock);
                    this.writeBlock(emptyAddress, _Disk.createEmptyBlock());
                }
                this.deleteFile(destination);
                return "disk-error";
            }

            return "linked";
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
                if (pointer === "---") {
                    return { status: "success", content: "" };
                }

                // Empty hard-linked files use a shared allocated sentinel.
                if (!/^[1-3][0-7][0-7]$/.test(pointer)) {
                    return { status: "disk-error", content: "" };
                }

                var emptyBlock = this.readBlock(
                    pointer.charAt(0) + ":" +
                    pointer.charAt(1) + ":" + pointer.charAt(2)
                );

                return emptyBlock !== null && emptyBlock.length === 64 &&
                    emptyBlock.substring(0, 4) === "1---"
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
            var links = this.getLinkedEntries(pointer);

            if (links === null) {
                return "disk-error";
            }

            // Removing one hard link must not free shared data.
            if (links.length > 1) {
                return this.writeBlock(directoryAddress,
                    "0" + directoryBlock.substring(1))
                    ? "deleted" : "disk-error";
            }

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

            // A zero-length hard-link sentinel still owns one data block.
            if (remaining === 0 && addresses.length === 0 && pointer !== "---") {
                if (!/^[1-3][0-7][0-7]$/.test(pointer)) {
                    return "disk-error";
                }
                var sentinelAddress = pointer.charAt(0) + ":" +
                    pointer.charAt(1) + ":" + pointer.charAt(2);
                var sentinel = this.readBlock(sentinelAddress);
                if (sentinel === null || sentinel.length !== 64 ||
                    sentinel.substring(0, 4) !== "1---") {
                    return "disk-error";
                }
                addresses.push(sentinelAddress);
                blocks.push(sentinel);
                pointer = "---";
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

            if (typeof content !== "string" || content.length > 65535) {
                return "invalid-data";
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

            if (oldAddresses.length === 0 && oldPointer !== "---") {
                // Zero-length shared file's allocated sentinel.
                if (!/^[1-3][0-7][0-7]$/.test(oldPointer)) {
                    return "disk-error";
                }
                var sentinelAddress = oldPointer.charAt(0) + ":" +
                    oldPointer.charAt(1) + ":" + oldPointer.charAt(2);
                var sentinelBlock = this.readBlock(sentinelAddress);
                if (sentinelBlock === null || sentinelBlock.length !== 64 ||
                    sentinelBlock.substring(0, 4) !== "1---") {
                    return "disk-error";
                }
                oldAddresses.push(sentinelAddress);
                oldPointer = "---";
            }

            if (oldPointer !== "---") {
                return "disk-error";
            }

            var linkedAddresses = this.getLinkedEntries(
                directoryBlock.substring(1, 4)
            );

            if (linkedAddresses === null) {
                return "disk-error";
            }

            // A regular empty file has no shared data pointer.
            if (linkedAddresses.length === 0) {
                linkedAddresses.push(directoryAddress);
            }

            var linkedBlocks: string[] = [];
            for (var l = 0; l < linkedAddresses.length; l++) {
                var linkedBlock = this.readBlock(linkedAddresses[l]);
                if (linkedBlock === null || linkedBlock.length !== 64 ||
                    linkedBlock.charAt(0) !== "1" ||
                    linkedBlock.substring(12, 16) !== oldSizeHex) {
                    return "disk-error";
                }
                linkedBlocks.push(linkedBlock);
            }

            // Retain a shared sentinel when linked files are written empty.
            var requiredBlocks = Math.ceil(content.length / 30);
            if (requiredBlocks === 0 && linkedAddresses.length > 1) {
                requiredBlocks = 1;
            }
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
            // Update every filename sharing the same data. Each keeps
            // its own filename and original creation date.
            for (var a = 0; a < linkedAddresses.length; a++) {
                var current = linkedBlocks[a];
                var replacement = "1" + firstPointer +
                    current.substring(4, 12) + sizeHex +
                    current.substring(16);

                if (!this.writeBlock(linkedAddresses[a], replacement)) {
                    for (var b = 0; b < a; b++) {
                        this.writeBlock(linkedAddresses[b], linkedBlocks[b]);
                    }
                    for (var y = 0; y < writtenAddresses.length; y++) {
                        this.writeBlock(writtenAddresses[y], _Disk.createEmptyBlock());
                    }
                    return "disk-error";
                }
            }

            // All linked directory entries now point to the new data.
            // Release the old chain only once.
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


        // Identify all active file data blocks. Validate each chain before
        // allowing maintenance operations to modify disk metadata.
        private inspectActiveFiles(): {
            status: string;
            referenced: { [address: string]: boolean };
            groups: { pointer: string; size: number; entries: string[]; content: string }[];
        } {

            var referenced: { [address: string]: boolean } = {};
            var groups: { pointer: string; size: number; entries: string[]; content: string }[] = [];
            var byPointer: { [pointer: string]: number } = {};
            var directories = this.getDirectoryBlocks();

            for (var i = 0; i < directories.length; i++) {
                var entry = this.readBlock(directories[i]);

                if (entry === null || entry.length !== 64) {
                    return { status: "disk-error", referenced: {}, groups: [] };
                }

                if (entry.charAt(0) === "0") {
                    continue;
                }

                var name = this.decodeFileName(entry);
                var sizeHex = entry.substring(12, 16);

                if (entry.charAt(0) !== "1" || name === null || name.length === 0 ||
                    !/^[0-9A-Fa-f]{4}$/.test(sizeHex)) {
                    return { status: "disk-error", referenced: {}, groups: [] };
                }

                var pointer = entry.substring(1, 4);
                var size = parseInt(sizeHex, 16);
                var file = this.readFile(name);

                if (file.status !== "success") {
                    return { status: "disk-error", referenced: {}, groups: [] };
                }

                if (size === 0 && pointer === "---") {
                    groups.push({ pointer: "---", size: 0,
                        entries: [directories[i]], content: "" });
                    continue;
                }

                if (byPointer[pointer] !== undefined) {
                    var group = groups[byPointer[pointer]];
                    if (group.size !== size || group.content !== file.content) {
                        return { status: "disk-error", referenced: {}, groups: [] };
                    }
                    group.entries.push(directories[i]);
                    continue;
                }

                if (!/^[1-3][0-7][0-7]$/.test(pointer)) {
                    return { status: "disk-error", referenced: {}, groups: [] };
                }

                var blockPointer = pointer;
                var count = Math.max(1, Math.ceil(size / 30));
                var visited: { [address: string]: boolean } = {};

                for (var j = 0; j < count; j++) {
                    if (!/^[1-3][0-7][0-7]$/.test(blockPointer)) {
                        return { status: "disk-error", referenced: {}, groups: [] };
                    }

                    var address = blockPointer.charAt(0) + ":" +
                        blockPointer.charAt(1) + ":" + blockPointer.charAt(2);

                    if (visited[address] || referenced[address]) {
                        return { status: "disk-error", referenced: {}, groups: [] };
                    }

                    var block = this.readBlock(address);
                    if (block === null || block.length !== 64 || block.charAt(0) !== "1") {
                        return { status: "disk-error", referenced: {}, groups: [] };
                    }

                    visited[address] = true;
                    referenced[address] = true;
                    blockPointer = block.substring(1, 4);
                }

                if (blockPointer !== "---") {
                    return { status: "disk-error", referenced: {}, groups: [] };
                }

                byPointer[pointer] = groups.length;
                groups.push({ pointer: pointer, size: size,
                    entries: [directories[i]], content: file.content });
            }

            return { status: "success", referenced: referenced, groups: groups };
        }

        // Roll back a multi-block maintenance operation if storage fails.
        private restoreDisk(addresses: string[], original: string[]): void {
            for (var i = 0; i < addresses.length; i++) {
                this.writeBlock(addresses[i], original[i]);
            }
        }

        // Recover a deleted directory entry if its original data chain
        // remains intact, or if another active hard link still owns it.
        public recoverFile(filename: string): string {

            if (!this.isReady()) return "driver-unavailable";
            if (!this.isFormatted()) return "unformatted";
            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(filename)) return "invalid-name";
            if (this.findFile(filename) !== null) return "duplicate";

            var scan = this.inspectActiveFiles();
            if (scan.status !== "success") return "disk-error";

            var directories = this.getDirectoryBlocks();
            var deletedAddress: string = null;
            var entry: string = null;

            for (var i = 0; i < directories.length; i++) {
                var block = this.readBlock(directories[i]);
                if (block !== null && block.length === 64 && block.charAt(0) === "0" &&
                    this.decodeDeletedName(block) === filename) {
                    deletedAddress = directories[i];
                    entry = block;
                    break;
                }
            }

            if (deletedAddress === null) return "not-recoverable";

            var sizeHex = entry.substring(12, 16);
            if (!/^[0-9A-Fa-f]{4}$/.test(sizeHex)) return "not-recoverable";

            var size = parseInt(sizeHex, 16);
            var pointer = entry.substring(1, 4);
            var addresses: string[] = [];
            var original: string[] = [];
            var activeGroup = false;

            for (var g = 0; g < scan.groups.length; g++) {
                if (pointer !== "---" && scan.groups[g].pointer === pointer &&
                    scan.groups[g].size === size) {
                    activeGroup = true;
                    break;
                }
            }

            if (!activeGroup && (size > 0 || pointer !== "---")) {
                var current = pointer;
                var count = Math.max(1, Math.ceil(size / 30));
                var visited: { [address: string]: boolean } = {};

                for (var j = 0; j < count; j++) {
                    if (!/^[1-3][0-7][0-7]$/.test(current)) return "not-recoverable";
                    var address = current.charAt(0) + ":" +
                        current.charAt(1) + ":" + current.charAt(2);
                    if (visited[address] || scan.referenced[address]) return "not-recoverable";
                    var data = this.readBlock(address);
                    if (data === null || data.length !== 64 || data.charAt(0) !== "0") {
                        return "not-recoverable";
                    }
                    visited[address] = true;
                    addresses.push(address);
                    original.push(data);
                    current = data.substring(1, 4);
                }

                if (current !== "---") return "not-recoverable";
            }

            // Check the old bytes before restoring their allocation flags.
            for (var k = 0; k < addresses.length; k++) {
                if (!this.writeBlock(addresses[k], "1" + original[k].substring(1))) {
                    for (var r = 0; r < k; r++) this.writeBlock(addresses[r], original[r]);
                    return "disk-error";
                }
            }

            if (!this.writeBlock(deletedAddress, "1" + entry.substring(1))) {
                for (var m = 0; m < addresses.length; m++) {
                    this.writeBlock(addresses[m], original[m]);
                }
                return "disk-error";
            }

            // Ensure restored file is readable; undo if not.
            if (this.readFile(filename).status !== "success") {
                this.writeBlock(deletedAddress, entry);
                for (var n = 0; n < addresses.length; n++) {
                    this.writeBlock(addresses[n], original[n]);
                }
                return "not-recoverable";
            }

            return "recovered";
        }

        private decodeDeletedName(block: string): string {
            if (block === null || block.length !== 64 || block.charAt(0) !== "0") {
                return null;
            }
            return this.decodeFileName("1" + block.substring(1));
        }

        // Reclaim allocated blocks that are not reachable from any
        // active directory entry. Preserve payloads for forensic recovery.
        public checkDisk(): { status: string; reclaimed: number } {

            if (!this.isReady()) return { status: "driver-unavailable", reclaimed: 0 };
            if (!this.isFormatted()) return { status: "unformatted", reclaimed: 0 };

            var scan = this.inspectActiveFiles();
            if (scan.status !== "success") return { status: "disk-error", reclaimed: 0 };

            var addresses = this.getDataBlocks();
            var original: string[] = [];
            var changed: number[] = [];

            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);
                if (block === null || block.length !== 64 ||
                    (block.charAt(0) !== "0" && block.charAt(0) !== "1")) {
                    return { status: "disk-error", reclaimed: 0 };
                }
                original.push(block);
            }

            for (var j = 0; j < addresses.length; j++) {
                if (original[j].charAt(0) === "1" && !scan.referenced[addresses[j]]) {
                    if (!this.writeBlock(addresses[j], "0" + original[j].substring(1))) {
                        this.restoreDisk(addresses, original);
                        return { status: "disk-error", reclaimed: 0 };
                    }
                    changed.push(j);
                }
            }

            return { status: "success", reclaimed: changed.length };
        }

        // Pack active file chains into consecutive data blocks. Keep each
        // hard-link group pointing to one shared chain after relocation.
        // Defragmentation can overwrite deleted-file remnants.
        public defragment(): { status: string; moved: number } {

            if (!this.isReady()) return { status: "driver-unavailable", moved: 0 };
            if (!this.isFormatted()) return { status: "unformatted", moved: 0 };

            var scan = this.inspectActiveFiles();
            if (scan.status !== "success") return { status: "disk-error", moved: 0 };

            var addresses = this.getAllBlocks();
            var original: string[] = [];
            for (var i = 0; i < addresses.length; i++) {
                var value = this.readBlock(addresses[i]);
                if (value === null || value.length !== 64) {
                    return { status: "disk-error", moved: 0 };
                }
                original.push(value);
            }

            var dataAddresses = this.getDataBlocks();
            var newBlocks: { [address: string]: string } = {};
            var changedEntries: { address: string; block: string }[] = [];
            var position = 0;
            var moved = 0;

            for (var g = 0; g < scan.groups.length; g++) {
                var group = scan.groups[g];
                if (group.pointer === "---") continue;

                var required = Math.max(1, Math.ceil(group.size / 30));
                if (position + required > dataAddresses.length) {
                    return { status: "disk-error", moved: 0 };
                }

                var newPointer = dataAddresses[position].replace(/:/g, "");
                if (newPointer !== group.pointer) moved++;

                for (var j = 0; j < required; j++) {
                    var chunk = group.content.substring(j * 30, (j + 1) * 30);
                    var hex = "";
                    for (var c = 0; c < chunk.length; c++) {
                        var code = chunk.charCodeAt(c).toString(16).toUpperCase();
                        hex += (code.length < 2 ? "0" : "") + code;
                    }
                    while (hex.length < 60) hex += "0";
                    var next = j + 1 < required
                        ? dataAddresses[position + j + 1].replace(/:/g, "") : "---";
                    newBlocks[dataAddresses[position + j]] = "1" + next + hex;
                }

                for (var e = 0; e < group.entries.length; e++) {
                    var oldEntry = this.readBlock(group.entries[e]);
                    changedEntries.push({ address: group.entries[e],
                        block: "1" + newPointer + oldEntry.substring(4) });
                }
                position += required;
            }

            for (var d = 0; d < dataAddresses.length; d++) {
                var newBlock = newBlocks[dataAddresses[d]] || _Disk.createEmptyBlock();
                if (!this.writeBlock(dataAddresses[d], newBlock)) {
                    this.restoreDisk(addresses, original);
                    return { status: "disk-error", moved: 0 };
                }
            }

            for (var x = 0; x < changedEntries.length; x++) {
                if (!this.writeBlock(changedEntries[x].address, changedEntries[x].block)) {
                    this.restoreDisk(addresses, original);
                    return { status: "disk-error", moved: 0 };
                }
            }

            return { status: "success", moved: moved };
        }

    }
}
