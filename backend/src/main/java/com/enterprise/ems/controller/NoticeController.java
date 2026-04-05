package com.enterprise.ems.controller;

import com.enterprise.ems.dto.NoticeItemDto;
import com.enterprise.ems.dto.PageResponse;
import com.enterprise.ems.entity.Notice;
import com.enterprise.ems.entity.NoticeRead;
import com.enterprise.ems.repository.NoticeReadRepository;
import com.enterprise.ems.repository.NoticeRepository;
import com.enterprise.ems.service.DemoUser;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notices")
@RequiredArgsConstructor
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final NoticeReadRepository noticeReadRepository;

    @GetMapping
    public PageResponse<NoticeItemDto> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Boolean read
    ) {
        Set<Long> readIds = noticeReadRepository.findByUserId(DemoUser.ID).stream()
                .map(NoticeRead::getNoticeId)
                .collect(Collectors.toSet());

        List<NoticeItemDto> all = noticeRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .filter(n -> type == null || type.isBlank() || type.equals(n.getType()))
                .map(n -> new NoticeItemDto(n.getId(), n.getTitle(), n.getContent(), n.getType(), n.getCreatedAt(), readIds.contains(n.getId())))
                .filter(n -> read == null || n.read() == read)
                .toList();

        int total = all.size();
        int from = Math.min(page * size, total);
        int to = Math.min(from + size, total);
        List<NoticeItemDto> slice = from >= total ? List.of() : all.subList(from, to);
        int totalPages = size == 0 ? 0 : (int) Math.ceil(total / (double) size);
        return new PageResponse<>(slice, page, size, total, totalPages);
    }

    @PatchMapping("/{id}/read")
    @Transactional
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@PathVariable Long id) {
        noticeRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!noticeReadRepository.existsByNoticeIdAndUserId(id, DemoUser.ID)) {
            noticeReadRepository.save(NoticeRead.builder().noticeId(id).userId(DemoUser.ID).build());
        }
    }
}
