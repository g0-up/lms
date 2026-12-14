---
title: Plan tự sinh mã khóa học và mã chặng từ tên
date: 2026-12-14
summary: "Lập plan 2 phase: gợi ý slug in hoa từ tên trong hộp thoại tạo, chỉ sửa apps/web, API không đổi."
---

# Plan tự sinh mã khóa học và mã chặng từ tên

## What happened
Lập plan `plans/261214-0412-course-stage-code-autogen` cho yêu cầu tự sinh Mã khóa học và Mã chặng từ tên. Chưa hiện thực.

Soát code cho thấy hai hộp thoại "Tạo khóa học" và "Tạo chặng" cùng dùng `apps/web/src/features/stages/components/code-name-dialog.tsx`, nên một lần sửa phục vụ cả hai. Web chưa có hàm bỏ dấu tiếng Việt; phía Go có `domain.Slugify` cho `lesson_key` làm tham chiếu.

## Decision
- Người dùng chọn: mã là gợi ý ở giao diện, vẫn sửa được; sau khi sửa tay thì không tự đổi nữa.
- Người dùng chọn: dạng slug in hoa (`LAP-TRINH-NANG-CAO`), cắt ở 20 ký tự theo ranh giới từ, khớp regex `^[A-Z0-9][A-Z0-9_-]{1,19}$` ở `apps/api/internal/domain/code.go`.
- Hợp đồng API và `apps/api` giữ nguyên; luồng CONFLICT khi trùng mã giữ nguyên.
- Giả định chưa được xác nhận: đưa ô Tên lên trước ô Mã.

## Next steps
- Xác nhận giả định về thứ tự ô.
- Chạy `/ak:cook plans/261214-0412-course-stage-code-autogen/plan.md`.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
