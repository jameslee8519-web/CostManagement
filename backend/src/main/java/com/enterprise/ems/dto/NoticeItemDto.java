package com.enterprise.ems.dto;

import java.time.Instant;

public record NoticeItemDto(Long id, String title, String content, String type, Instant createdAt, boolean read) {
}
