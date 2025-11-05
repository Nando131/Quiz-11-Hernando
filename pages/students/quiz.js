"use client";
import { useEffect, useState } from "react";
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  Popconfirm,
  message,
  Space,
  Checkbox,
} from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";

export default function StudentsQuizPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [search, setSearch] = useState("");
  const [simulateError, setSimulateError] = useState(false);

  const apiBase = "/api/students";

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}${simulateError ? "?simulate=1" : ""}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to fetch");
      }
      const data = await res.json();
      setStudents(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      message.error("Gagal mengambil data: " + err.message);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [simulateError]);

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/${id}${simulateError ? "?simulate=1" : ""}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Delete failed");
      }
      message.success("Berhasil menghapus siswa");
      await fetchStudents();
    } catch (err) {
      message.error("Gagal menghapus: " + err.message);
      setLoading(false);
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (editing) {
        const res = await fetch(
          `${apiBase}/${editing.id}${simulateError ? "?simulate=1" : ""}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          }
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Update failed");
        }
        message.success("Berhasil mengupdate siswa");
      } else {
        const res = await fetch(`${apiBase}${simulateError ? "?simulate=1" : ""}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Create failed");
        }
        message.success("Berhasil menambahkan siswa");
      }
      form.resetFields();
      setModalOpen(false);
      await fetchStudents();
    } catch (err) {
      message.error("Operasi gagal: " + (err.message || err));
      setLoading(false);
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 120 },
    { title: "Nama", dataIndex: "name", sorter: (a, b) => a.name.localeCompare(b.name) },
    { title: "Usia", dataIndex: "age", width: 100 },
    { title: "Jurusan", dataIndex: "major", width: 150 },
    {
      title: "Aksi",
      key: "action",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="Yakin ingin menghapus?"
            onConfirm={() => handleDelete(record.id)}
            okText="Ya"
            cancelText="Tidak"
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filtered = students.filter((s) =>
    s.name?.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div style={{ padding: 24 }}>
      <h2>Student Management — CRUD Quiz</h2>

      <Space style={{ marginBottom: 16, gap: 12 }}>
        <Input.Search
          placeholder="Cari nama siswa..."
          allowClear
          onSearch={(v) => setSearch(v)}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 240 }}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Tambah Siswa
        </Button>

        <Checkbox
          checked={simulateError}
          onChange={(e) => setSimulateError(e.target.checked)}
        >
          Simulate API Error
        </Checkbox>

        <Button onClick={fetchStudents}>Refresh</Button>
      </Space>

      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 7 }}
      />

      <Modal
        title={editing ? "Edit Siswa" : "Tambah Siswa"}
        open={modalOpen}
        onOk={handleOk}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        okText="Simpan"
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            label="Nama"
            name="name"
            rules={[{ required: true, message: "Masukkan nama" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Usia" name="age">
            <Input type="number" />
          </Form.Item>

          <Form.Item label="Jurusan" name="major">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
