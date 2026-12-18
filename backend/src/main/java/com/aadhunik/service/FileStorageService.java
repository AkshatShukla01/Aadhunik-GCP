package com.aadhunik.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class FileStorageService {

    @Value("${app.storage.upload-dir:./uploads/bills}")
    private String uploadDir;

    public String saveFile(String filename, byte[] content) throws IOException {
        Path root = Paths.get(uploadDir);
        if (!Files.exists(root)) {
            Files.createDirectories(root);
        }
        Path target = root.resolve(filename);
        try (FileOutputStream fos = new FileOutputStream(target.toFile())) {
            fos.write(content);
        }
        return target.toAbsolutePath().toString();
    }

    public boolean deleteFile(String pathString) {
        try {
            return Files.deleteIfExists(Paths.get(pathString));
        } catch (IOException e) {
            return false;
        }
    }
}
