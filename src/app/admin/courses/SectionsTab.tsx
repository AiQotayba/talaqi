"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import {
  Layers,
  Plus,
  Trash2,
  Edit3,
  Star,
  Code,
  Briefcase,
  Wrench,
  Languages,
  Palette,
  Calculator,
  HeartPulse,
  BarChart3,
  Compass,
  FolderKanban,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ISectionItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order: number;
  isActive: boolean;
  featured: boolean;
}

const ICON_MAP: Record<string, any> = {
  Code,
  Briefcase,
  Wrench,
  Languages,
  Palette,
  Calculator,
  HeartPulse,
  BarChart3,
  Compass,
  FolderKanban,
};

export default function SectionsTab() {
  const [sections, setSections] = useState<ISectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<ISectionItem | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "Compass",
    order: 1,
    isActive: true,
    featured: true,
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const token = Cookies.get("authorization");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchSections = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/admin/sections", { headers });
      setSections(res.data);
    } catch (err) {
      console.error("Error loading sections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const openAddDialog = () => {
    setEditingSection(null);
    setFormData({
      name: "",
      slug: "",
      description: "",
      icon: "Code",
      order: sections.length + 1,
      isActive: true,
      featured: true,
    });
    setErrorMsg("");
    setDialogOpen(true);
  };

  const openEditDialog = (section: ISectionItem) => {
    setEditingSection(section);
    setFormData({
      name: section.name,
      slug: section.slug,
      description: section.description || "",
      icon: section.icon || "Code",
      order: section.order || 1,
      isActive: section.isActive ?? true,
      featured: section.featured ?? true,
    });
    setErrorMsg("");
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("يرجى إدخال اسم القسم");
      return;
    }

    try {
      setSaving(true);
      if (editingSection) {
        await axios.put(`/api/admin/sections/${editingSection._id}`, formData, { headers });
      } else {
        await axios.post("/api/admin/sections", formData, { headers });
      }
      setDialogOpen(false);
      fetchSections();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "حدث خطأ أثناء الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (section: ISectionItem) => {
    try {
      const updated = !section.isActive;
      setSections((prev) =>
        prev.map((s) => (s._id === section._id ? { ...s, isActive: updated } : s))
      );
      await axios.put(`/api/admin/sections/${section._id}`, { isActive: updated }, { headers });
    } catch (err) {
      console.error("Error toggling section status:", err);
      fetchSections();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا القسم؟")) return;
    try {
      await axios.delete(`/api/admin/sections/${id}`, { headers });
      setSections((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert("حدث خطأ أثناء الحذف");
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-black text-slate-800">
            أقسام وتصنيفات التدريبات
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            تنظيم وتصنيف الدورات وفق مسارات تخصصية واضحة للطلاب والمراكز
          </p>
        </div>

        <Button
          onClick={openAddDialog}
          className="bg-[#123D3A] hover:bg-[#0E2F2D] text-white flex items-center gap-1.5 rounded-xl text-xs font-bold h-9 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة قسم جديد</span>
        </Button>
      </div>

      {/* Sections Table Card */}
      <Card className="bg-white border-slate-200/90 overflow-hidden shadow-2xs rounded-2xl">
        {loading ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            جاري تحميل الأقسام...
          </div>
        ) : sections.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            لا توجد أقسام مسجلة. انقر على "إضافة قسم جديد" للبدء.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70 border-b border-slate-100">
                <TableHead className="w-12 text-center text-xs font-bold">ترتيب</TableHead>
                <TableHead className="text-xs font-bold">القسم والأيقونة</TableHead>
                <TableHead className="text-xs font-bold">الاسم البرمجي (Slug)</TableHead>
                <TableHead className="hidden md:table-cell text-xs font-bold">الوصف</TableHead>
                <TableHead className="text-center text-xs font-bold">الحالة</TableHead>
                <TableHead className="text-center text-xs font-bold">مميز</TableHead>
                <TableHead className="text-left text-xs font-bold">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((section) => {
                const IconComponent = ICON_MAP[section.icon || ""] || FolderKanban;
                return (
                  <TableRow key={section._id} className="hover:bg-slate-50/50">
                    <TableCell className="text-center font-bold text-slate-400 text-xs">
                      {section.order}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-[#123D3A] shrink-0 border border-slate-200/60">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-900 text-xs">
                          {section.name}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] text-slate-500 rounded-lg">
                        {section.slug}
                      </Badge>
                    </TableCell>

                    <TableCell className="hidden md:table-cell text-xs text-slate-500 max-w-xs truncate">
                      {section.description || "بدون وصف"}
                    </TableCell>

                    <TableCell className="text-center">
                      <div className="inline-flex items-center justify-center">
                        <Switch
                          checked={section.isActive}
                          onCheckedChange={() => handleToggleActive(section)}
                        />
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      {section.featured ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>رئيسي</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </TableCell>

                    <TableCell className="text-left">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(section)}
                          className="h-8 px-2.5 rounded-lg text-xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(section._id)}
                          className="h-8 px-2.5 rounded-lg text-xs bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Add / Edit Section Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl text-right">
          <DialogHeader className="text-right">
            <DialogTitle>
              {editingSection ? "تعديل القسم التدريبي" : "إضافة قسم وتصنيف جديد"}
            </DialogTitle>
            <DialogDescription>
              أدخل اسم القسم ليظهر كفلتر وتصنيف للطلاب في المنصة.
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 text-right">
            <div className="space-y-1.5">
              <Label htmlFor="secName">اسم القسم (عربي) *</Label>
              <Input
                id="secName"
                value={formData.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({
                    ...formData,
                    name: val,
                    slug: formData.slug || val.toLowerCase().trim().replace(/\s+/g, "-"),
                  });
                }}
                placeholder="مثال: ذكاء اصطناعي وأتمتة"
                required
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="secSlug">المعرف البرمجي (Slug)</Label>
              <Input
                id="secSlug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="ai-automation"
                className="rounded-xl font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="secDesc">الوصف التعريفي</Label>
              <Input
                id="secDesc"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر لمجال التدريب..."
                className="rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="secIcon">الأيقونة</Label>
                <select
                  id="secIcon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold focus:outline-none focus:border-[#123D3A]"
                >
                  {Object.keys(ICON_MAP).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="secOrder">ترتيب العرض</Label>
                <Input
                  id="secOrder"
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) || 1 })}
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs font-bold text-slate-700">تفعيل القسم</span>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs font-bold text-slate-700">تثبيت كقسم رئيسي</span>
              <Switch
                checked={formData.featured}
                onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
              />
            </div>

            <DialogFooter className="flex items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl text-xs"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-xl text-xs font-bold bg-[#123D3A] hover:bg-[#0E2F2D] text-white"
              >
                {saving ? "جاري الحفظ..." : editingSection ? "تحديث القسم" : "إضافة القسم"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
