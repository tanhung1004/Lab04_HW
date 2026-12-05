import { Router } from 'express';
import mongoose from 'mongoose';
import Appeal from '../../models/homework2/Appeal.js';
import Dossier from '../../models/homework2/Dossier.js';

const router = Router();

router.get('/:playerID', async (req, res) => {
  const playerID = req.params.playerID.trim().toLowerCase();

  if (!/^[a-z0-9_-]+$/.test(playerID)) {
    return res.status(400).json({ message: 'Mã người chơi không hợp lệ.' });
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  try {
    const dossier = await Dossier.findOne({ playerID }).lean();

    if (!dossier) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ người chơi.' });
    }

    const existingAppeal = await Appeal.findOne({ dossier: dossier._id })
      .select('_id status submittedAt')
      .lean();

    return res.json({ data: { ...dossier, existingAppeal: existingAppeal ? {
      id: existingAppeal._id,
      status: existingAppeal.status,
      submittedAt: existingAppeal.submittedAt,
    } : null } });
  } catch (error) {
    console.error('Không thể đọc dossier:', error.message);
    return res.status(500).json({ message: 'Không thể tải hồ sơ lúc này.' });
  }
});

router.post('/:playerID/appeals', async (req, res) => {
  const playerID = req.params.playerID.trim().toLowerCase();

  if (!/^[a-z0-9_-]+$/.test(playerID)) {
    return res.status(400).json({ message: 'Mã người chơi không hợp lệ.' });
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  try {
    const dossier = await Dossier.findOne({ playerID });
    if (!dossier) return res.status(404).json({ message: 'Không tìm thấy hồ sơ người chơi.' });

    const deadline = dossier.case?.appealDeadlineAt;
    if (deadline && Date.now() > deadline.getTime()) {
      return res.status(410).json({ message: 'Đã quá hạn gửi kháng nghị.' });
    }

    const answers = req.body?.answers;
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({ message: 'Dữ liệu kháng nghị không hợp lệ.' });
    }

    const fields = dossier.appealForm || [];
    const allowedNames = new Set(fields.map((field) => field.name));
    const unknownFields = Object.keys(answers).filter((name) => !allowedNames.has(name));
    if (unknownFields.length) {
      return res.status(422).json({ message: 'Dữ liệu có trường không thuộc form này.' });
    }

    const errors = {};
    const normalizedAnswers = fields.map((field) => {
      const rawValue = answers[field.name] ?? '';
      if (typeof rawValue !== 'string') {
        errors[field.name] = 'Giá trị phải là văn bản.';
        return { name: field.name, value: '' };
      }
      const value = rawValue.trim();
      if (field.required && !value) errors[field.name] = `${field.label} là bắt buộc.`;
      else if (value && field.minLength && value.length < field.minLength) errors[field.name] = `Nhập ít nhất ${field.minLength} ký tự.`;
      else if (value && field.maxLength && value.length > field.maxLength) errors[field.name] = `Không nhập quá ${field.maxLength} ký tự.`;
      else if (value && field.type === 'url') {
        try {
          const url = new URL(value);
          if (!['http:', 'https:'].includes(url.protocol)) errors[field.name] = 'Đường dẫn phải dùng http hoặc https.';
        } catch {
          errors[field.name] = 'Nhập một đường dẫn hợp lệ.';
        }
      } else if (value && field.type === 'select' && field.options.length && !field.options.some((option) => option.value === value)) {
        errors[field.name] = 'Giá trị không nằm trong danh sách lựa chọn.';
      }
      return { name: field.name, value };
    });

    if (Object.keys(errors).length) {
      return res.status(422).json({ message: 'Vui lòng kiểm tra lại các trường.', errors });
    }

    const existingAppeal = await Appeal.findOne({ dossier: dossier._id, status: { $in: ['submitted', 'under-review'] } }).lean();
    if (existingAppeal) {
      return res.status(409).json({ message: 'Hồ sơ này đã có kháng nghị được gửi.' });
    }

    const appeal = await Appeal.create({
      dossier: dossier._id,
      playerID: dossier.playerID,
      caseID: dossier.case.caseID,
      answers: normalizedAnswers,
    });

    return res.status(201).json({ data: { id: appeal.id, status: appeal.status, submittedAt: appeal.submittedAt } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Hồ sơ này đã có kháng nghị được gửi.' });
    }
    console.error('Không thể lưu appeal:', error.message);
    return res.status(500).json({ message: 'Không thể gửi kháng nghị lúc này.' });
  }
});

export default router;
