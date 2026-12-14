---
title: "Tự sinh Mã khóa học và Mã chặng từ tên"
description: "Trong hộp thoại Tạo khóa học và Tạo chặng, ô mã tự điền một slug in hoa sinh từ tên; người dùng vẫn sửa được mã."
status: in-progress
priority: P2
effort: "3h"
issue: ""
branch: master
tags: [feature, frontend]
blockedBy: []
blocks: []
created: 2026-12-14
---

# Tự sinh Mã khóa học và Mã chặng từ tên

## Overview

Trong hộp thoại "Tạo khóa học" và "Tạo chặng", ô mã tự điền một slug in hoa sinh từ tên khi người dùng gõ tên. Người dùng vẫn sửa được mã; sau khi sửa tay, mã không tự đổi nữa. Thay đổi chỉ nằm ở `apps/web`: hai hộp thoại cùng dùng `CodeNameDialog`, nên một lần sửa phục vụ cả hai.

## Kết quả, ràng buộc, ngoài phạm vi

**Kết quả mong muốn**

- Gõ "Lập trình nâng cao" vào Tên khóa học thì Mã khóa học hiện `LAP-TRINH-NANG-CAO`. Gõ "Docker cơ bản" vào Tên chặng thì Mã chặng hiện `DOCKER-CO-BAN`.
- Mã gợi ý luôn hợp lệ với quy tắc hiện có `^[A-Z0-9][A-Z0-9_-]{1,19}$` khi đủ 2 ký tự trở lên.

**Ràng buộc**

- Hợp đồng API giữ nguyên: `POST /api/v1/stages` và `POST /api/v1/courses` vẫn nhận `code` bắt buộc. Không sửa `apps/api`, không migration.
- Xử lý trùng mã giữ nguyên: server trả `CONFLICT`, hộp thoại giữ mở và báo lỗi ở ô mã.
- Các test hiện có (gõ mã trước, gõ tên sau) phải tiếp tục qua mà không sửa kỳ vọng.

**Ngoài phạm vi**

- Mã lớp (`ClassCode`) và `lesson_key`.
- Server tự sinh mã hoặc tự thêm hậu tố khi trùng.
- Đổi mã của khóa học, chặng đã tạo.
- Sửa `prototype/`.

## Quyết định đã chốt

| Quyết định | Lựa chọn | Nguồn |
|---|---|---|
| Cách sinh mã | Gợi ý ở giao diện, vẫn sửa được | Người dùng chọn, 2026-12-14 |
| Dạng mã | Slug in hoa, cắt ở 20 ký tự theo ranh giới từ | Người dùng chọn, 2026-12-14 |
| Thứ tự ô | Đưa ô Tên lên trước ô Mã để gõ tên xong thấy mã ngay | Giả định của người lập plan; đã hiện thực theo plan khi người dùng chạy cook |

## Phases

| # | Phase | Status | Effort | Phụ thuộc |
|---|-------|--------|--------|-----------|
| 1 | [Hàm sinh mã gợi ý từ tên](./phase-01-suggest-code-helper.md) | Completed | 1h | Không |
| 2 | [Tự điền mã trong hộp thoại tạo](./phase-02-dialog-auto-fill.md) | In progress (còn `make e2e`) | 2h | Phase 1 |

## Success Criteria

- [x] Gõ tên trong cả hai hộp thoại thì ô mã tự điền slug in hoa đúng quy tắc ở Phase 1.
- [x] Sửa tay ô mã thì mã giữ nguyên khi tên đổi; xóa trắng ô mã thì gợi ý chạy lại.
- [x] Mở lại hộp thoại thì trạng thái gợi ý được đặt lại.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` trong `apps/web` qua; `make e2e` qua, không sửa kỳ vọng của `content-rules.spec.ts` và `learning-cycle.spec.ts`.

## Docs impact

Không có tài liệu nào trong `docs/` mô tả hai hộp thoại tạo này (đã grep "Tạo chặng", "Tạo khóa học", "Mã chặng"), và hợp đồng API không đổi. Không cần cập nhật docs.

## Validation Log

### Session 1 — 2026-12-14
**Trigger:** Yêu cầu ban đầu không nói rõ nơi sinh mã và dạng mã.
**Questions asked:** 2

#### Questions & Answers

1. **[Architecture]** Mã khóa học và Mã chặng nên được tự sinh từ tên theo cách nào trong hộp thoại "Tạo khóa học" / "Tạo chặng"?
   - Options: Gợi ý, vẫn sửa được | Server tự sinh, ẩn ô mã | Hiện mã nhưng chỉ đọc
   - **Answer:** Gợi ý, vẫn sửa được
   - **Rationale:** Quyết định này giữ nguyên hợp đồng API và thu phạm vi về `apps/web`.
2. **[Requirements]** Mã sinh ra có dạng nào?
   - Options: Slug in hoa | Chữ cái đầu mỗi từ | Từ đầu + chữ cái đầu
   - **Answer:** Slug in hoa
   - **Rationale:** Xác định thuật toán và bộ test của Phase 1.

### Verification Results
- Claims checked: 8
- Verified: 8 | Failed: 0 | Unverified: 0
- Tier: Light
- Bằng chứng: `apps/web/src/features/stages/components/code-name-dialog.tsx` (hộp thoại dùng chung), `apps/web/src/features/stages/model/code-name-form.ts` (schema, `normalizeCode`), `apps/api/internal/domain/code.go:21` (regex mã), `apps/web/src/shared/ui/form-dialog.tsx` (reset khi mở, focus ô đầu tiên), `apps/web/e2e/content-rules.spec.ts:38` và `apps/web/e2e/learning-cycle.spec.ts:204` (điền mã trước tên).

### Whole-Plan Consistency Sweep
- Đã đọc lại `plan.md` và hai phase: quy tắc slug, giới hạn 20 ký tự, tên file và lệnh kiểm tra khớp nhau. Không còn mâu thuẫn.

<!-- slug: course-stage-code-autogen -->
