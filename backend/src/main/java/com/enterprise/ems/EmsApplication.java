package com.enterprise.ems;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.nio.file.Files;
import java.nio.file.Path;

@SpringBootApplication
public class EmsApplication {

    public static void main(String[] args) throws Exception {
        // SQLite がプロジェクトパス（マルチバイト等）で開けない環境向け：DB 親ディレクトリを確実に作成
        Path dbParent = Path.of(System.getProperty("user.home"), ".ems-internal");
        Files.createDirectories(dbParent);
        SpringApplication.run(EmsApplication.class, args);
    }
}
