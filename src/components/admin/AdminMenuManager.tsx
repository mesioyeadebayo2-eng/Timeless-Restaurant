"use client";

import Image from "next/image";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  formatMenuPrice,
  getActiveVariations,
  isExternalOrUploadImage,
  type MenuCategory,
  type MenuItem,
  type MenuVariation,
} from "@/data/restaurant";

interface AdminMenuManagerProps {
  categories: MenuCategory[];
  menu: MenuItem[];
  savingId: string | null;
  onPatch: (
    payload: Record<string, unknown>,
    id: string,
    successMsg?: string
  ) => Promise<boolean>;
}

async function uploadDishImageFile(file: File): Promise<{ url?: string; error?: string }> {
  if (!file.type.startsWith("image/")) {
    return { error: "Please select an image file (JPG, PNG, WebP, or AVIF)." };
  }
  if (file.size > 4 * 1024 * 1024) {
    return { error: "Image file size must be under 4 MB." };
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as { ok?: boolean; url?: string; message?: string };
    if (!res.ok || !data.ok || !data.url) {
      return { error: data.message || "Could not upload image." };
    }
    return { url: data.url };
  } catch {
    return { error: "Network error while uploading image." };
  }
}

export function AdminMenuManager({
  categories,
  menu,
  savingId,
  onPatch,
}: AdminMenuManagerProps) {
  const [showCategories, setShowCategories] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddDish, setShowAddDish] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<
    "active" | "available" | "out_of_stock" | "archived" | "all"
  >("active");
  const [dishSearch, setDishSearch] = useState("");

  const filteredMenu = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    return menu.filter((item) => {
      if (categoryFilter !== "all" && item.categoryId !== categoryFilter) {
        return false;
      }
      if (stockFilter === "active" && item.archived) return false;
      if (stockFilter === "available" && (item.archived || !item.available)) return false;
      if (stockFilter === "out_of_stock" && (item.archived || item.available)) return false;
      if (stockFilter === "archived" && !item.archived) return false;

      if (q) {
        const hay = `${item.name} ${item.description ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menu, categoryFilter, stockFilter, dishSearch]);

  const dishCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of menu) {
      if (!item.archived) {
        counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [menu]);

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#090808] p-4">
        <div>
          <p className="text-xs text-[#c7c7c7]">
            Manage categories, dishes, variations, prices (0 = Free), device uploads, URLs, Out-of-Stock states, and archives.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCategories((v) => !v)}
            className="border border-white/25 bg-[#010200] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:border-[#fdd835]"
          >
            {showCategories ? "Hide Categories" : `Manage Categories (${categories.length})`}
          </button>
          <button
            type="button"
            onClick={() => setShowAddDish((v) => !v)}
            className="border border-[#f4161c] bg-[#a40b07] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#f4161c]"
          >
            {showAddDish ? "Close Dish Form" : "+ Add New Dish"}
          </button>
        </div>
      </div>

      {/* Category Management Panel */}
      {showCategories && (
        <section className="border border-[#fdd835]/35 bg-[#090808] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="eyebrow text-[#fdd835]">Dynamic Category Manager</p>
              <p className="text-xs text-white/65">
                Categories with at least one non-archived dish automatically appear on the customer menu. Empty categories stay hidden.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddCategory((v) => !v)}
              className="border border-[#f4161c] bg-[#a40b07] px-3.5 py-2 text-xs uppercase tracking-[0.12em] text-white"
            >
              {showAddCategory ? "Close Category Form" : "+ New Category"}
            </button>
          </div>

          {showAddCategory && (
            <AddCategoryForm
              saving={savingId === "add-category"}
              onCreate={async (payload) => {
                const ok = await onPatch(
                  { action: "addCategory", ...payload },
                  "add-category"
                );
                if (ok) setShowAddCategory(false);
              }}
            />
          )}

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <CategoryAdminRow
                key={cat.id}
                category={cat}
                publishedCount={dishCountByCategory.get(cat.id) ?? 0}
                isFirst={idx === 0}
                isLast={idx === categories.length - 1}
                saving={savingId === `cat-${cat.id}`}
                onUpdate={(updates) =>
                  void onPatch(
                    { action: "updateCategory", categoryId: cat.id, ...updates },
                    `cat-${cat.id}`
                  )
                }
                onMove={(direction) =>
                  void onPatch(
                    { action: "reorderCategory", categoryId: cat.id, direction },
                    `cat-${cat.id}`,
                    "Category order updated."
                  )
                }
                onDelete={() =>
                  void onPatch(
                    { action: "deleteCategory", categoryId: cat.id },
                    `cat-${cat.id}`,
                    `Deleted category "${cat.name}".`
                  )
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Add Dish Form */}
      {showAddDish && (
        <AddDishForm
          categories={categories}
          saving={savingId === "add-menu-item"}
          onCreate={async (payload) => {
            const ok = await onPatch(
              { action: "addMenuItem", ...payload },
              "add-menu-item",
              `Added "${payload.name}" to the menu.`
            );
            if (ok) setShowAddDish(false);
          }}
        />
      )}

      {/* Dish Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#090808] p-4">
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter dishes by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-white/15 bg-[#010200] px-3 py-2 text-xs text-white"
          >
            <option value="all">All Categories ({menu.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter dishes by stock or archive status"
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(
                e.target.value as
                  | "active"
                  | "available"
                  | "out_of_stock"
                  | "archived"
                  | "all"
              )
            }
            className="border border-white/15 bg-[#010200] px-3 py-2 text-xs text-white"
          >
            <option value="active">Active Menu Dishes</option>
            <option value="available">Available Only</option>
            <option value="out_of_stock">Out of Stock Only</option>
            <option value="archived">Archived Dishes</option>
            <option value="all">All (Including Archived)</option>
          </select>
        </div>

        <input
          type="search"
          value={dishSearch}
          onChange={(e) => setDishSearch(e.target.value)}
          placeholder="Search dish name or description..."
          className="w-full sm:w-64 border border-white/15 bg-[#010200] px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#f4161c] focus:outline-none"
        />
      </div>

      {/* Dish List */}
      {filteredMenu.length === 0 ? (
        <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
          No dishes match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMenu.map((item) => (
            <DishAdminCard
              key={item.id}
              item={item}
              categories={categories}
              saving={savingId === item.id}
              onSave={(updates) =>
                void onPatch(
                  { action: "updateMenuItem", itemId: item.id, ...updates },
                  item.id
                )
              }
              onDelete={() =>
                void onPatch(
                  { action: "deleteMenuItem", itemId: item.id },
                  item.id,
                  `Deleted "${item.name}".`
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DualImageInput({
  value,
  onChange,
  label = "Dish Image (Upload or URL)",
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    const result = await uploadDishImageFile(file);
    setUploading(false);
    if (result.error) {
      setUploadError(result.error);
      return;
    }
    if (result.url) {
      onChange(result.url);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider text-white/60">
          {label}
        </span>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer border border-white/25 bg-[#010200] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#fdd835] hover:border-[#fdd835]">
            {uploading ? "Uploading..." : "Upload File"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[10px] uppercase tracking-wider text-white/55 hover:text-[#f4161c]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-white/15 bg-[#010200]">
          {value ? (
            <Image
              src={value}
              alt="Preview"
              fill
              unoptimized={isExternalOrUploadImage(value)}
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[9px] uppercase text-white/35">
              None
            </div>
          )}
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setUploadError(null);
            onChange(e.target.value);
          }}
          placeholder="Paste image URL or upload file..."
          className="w-full border border-white/15 bg-[#010200] px-3 py-2 text-xs text-white placeholder:text-white/35"
        />
      </div>

      {uploadError && <p className="text-[11px] text-[#f4161c]">{uploadError}</p>}
    </div>
  );
}

function AddCategoryForm({
  saving,
  onCreate,
}: {
  saving: boolean;
  onCreate: (payload: {
    name: string;
    shortName: string;
    description: string;
    image: string | null;
  }) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    await onCreate({
      name: name.trim(),
      shortName: shortName.trim() || name.trim(),
      description: description.trim(),
      image: image.trim() || null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 border border-white/15 bg-[#010200] p-4 sm:grid-cols-2 lg:grid-cols-12"
    >
      <div className="lg:col-span-3">
        <label className="block text-[10px] uppercase tracking-wider text-white/60">
          Category Name *
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Drinks & Beverages"
            className="mt-1 w-full border border-white/15 bg-[#090808] px-3 py-2 text-xs text-white"
          />
        </label>
      </div>
      <div className="lg:col-span-2">
        <label className="block text-[10px] uppercase tracking-wider text-white/60">
          Short Label
          <input
            type="text"
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
            placeholder="e.g. Drinks"
            className="mt-1 w-full border border-white/15 bg-[#090808] px-3 py-2 text-xs text-white"
          />
        </label>
      </div>
      <div className="lg:col-span-3">
        <label className="block text-[10px] uppercase tracking-wider text-white/60">
          Description (Optional)
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional category summary"
            className="mt-1 w-full border border-white/15 bg-[#090808] px-3 py-2 text-xs text-white"
          />
        </label>
      </div>
      <div className="sm:col-span-2 lg:col-span-4">
        <DualImageInput
          value={image}
          onChange={setImage}
          label="Category Image (Optional)"
        />
      </div>
      <div className="sm:col-span-2 lg:col-span-12 flex justify-end">
        <button
          type="submit"
          disabled={saving || name.trim().length < 2}
          className="border border-[#f4161c] bg-[#a40b07] px-4 py-2 text-xs uppercase tracking-[0.12em] text-white disabled:opacity-40"
        >
          {saving ? "Saving..." : "Create Category"}
        </button>
      </div>
    </form>
  );
}

function CategoryAdminRow({
  category,
  publishedCount,
  isFirst,
  isLast,
  saving,
  onUpdate,
  onMove,
  onDelete,
}: {
  category: MenuCategory;
  publishedCount: number;
  isFirst: boolean;
  isLast: boolean;
  saving: boolean;
  onUpdate: (updates: {
    name: string;
    shortName: string;
    description: string;
    image: string | null;
    archived: boolean;
  }) => void;
  onMove: (direction: "up" | "down") => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [shortName, setShortName] = useState(category.shortName);
  const [description, setDescription] = useState(category.description ?? "");
  const [image, setImage] = useState(category.image ?? "");

  return (
    <div className="grid grid-cols-1 gap-3 border border-white/10 bg-[#010200] p-4 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-3 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-stamp text-sm text-[#f4161c]">{category.roman}</span>
          <span
            className={`border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${
              category.archived
                ? "border-white/20 text-white/50"
                : publishedCount > 0
                ? "border-emerald-500/40 text-emerald-300"
                : "border-[#fdd835]/40 text-[#fdd835]"
            }`}
          >
            {category.archived
              ? "Archived"
              : publishedCount > 0
              ? `Visible (${publishedCount})`
              : "Empty (Hidden)"}
          </span>
        </div>
        <input
          type="text"
          aria-label={`Category name ${category.name}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-white/15 bg-[#090808] px-3 py-1.5 text-sm font-medium text-white"
        />
      </div>

      <div className="lg:col-span-2">
        <label className="block text-[10px] uppercase tracking-wider text-white/50">
          Short Label
          <input
            type="text"
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
            className="mt-1 w-full border border-white/15 bg-[#090808] px-3 py-1.5 text-xs text-white"
          />
        </label>
      </div>

      <div className="lg:col-span-3">
        <label className="block text-[10px] uppercase tracking-wider text-white/50">
          Description
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
            className="mt-1 w-full border border-white/15 bg-[#090808] px-3 py-1.5 text-xs text-white"
          />
        </label>
      </div>

      <div className="lg:col-span-4 flex flex-wrap items-center justify-between gap-2">
        <div className="w-full">
          <DualImageInput value={image} onChange={setImage} label="Category Image" />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            disabled={isFirst || saving}
            onClick={() => onMove("up")}
            className="border border-white/20 px-2 py-1 text-[10px] text-white disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={isLast || saving}
            onClick={() => onMove("down")}
            className="border border-white/20 px-2 py-1 text-[10px] text-white disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              onUpdate({
                name: name.trim() || category.name,
                shortName: shortName.trim() || name.trim() || category.shortName,
                description: description.trim(),
                image: image.trim() || null,
                archived: Boolean(category.archived),
              })
            }
            className="border border-[#f4161c] bg-[#a40b07] px-2.5 py-1 text-[10px] uppercase tracking-wider text-white"
          >
            Save
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              onUpdate({
                name: name.trim() || category.name,
                shortName: shortName.trim() || category.shortName,
                description: description.trim(),
                image: image.trim() || null,
                archived: !category.archived,
              })
            }
            className="border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#c7c7c7] hover:text-white"
          >
            {category.archived ? "Restore" : "Archive"}
          </button>
          {publishedCount === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={onDelete}
              className="border border-[#f4161c]/40 px-2 py-1 text-[10px] uppercase text-[#f4161c]"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function VariationBuilder({
  variations,
  onChange,
}: {
  variations: MenuVariation[];
  onChange: (next: MenuVariation[]) => void;
}) {
  const addRow = () => {
    const idx = variations.length + 1;
    onChange([
      ...variations,
      {
        id: `size-${Date.now().toString(36)}-${idx}`,
        name: idx === 1 ? "Small" : idx === 2 ? "Medium" : "Large",
        priceNaira: 0,
        available: true,
        isDefault: variations.length === 0,
      },
    ]);
  };

  return (
    <div className="space-y-2.5 border border-white/10 bg-[#010200] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-wider text-[#fdd835]">
          Portions &amp; Size Variations ({variations.length})
        </p>
        <button
          type="button"
          onClick={addRow}
          className="border border-white/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white hover:border-[#fdd835]"
        >
          + Add Size / Portion
        </button>
      </div>

      {variations.length === 0 ? (
        <p className="text-[11px] text-white/50">
          No size variations — customer sees the single standard dish price.
        </p>
      ) : (
        <div className="space-y-2">
          {variations.map((v, idx) => (
            <div
              key={v.id}
              className="grid grid-cols-1 gap-2 border border-white/10 bg-[#090808] p-2.5 sm:grid-cols-12 sm:items-center"
            >
              <input
                type="text"
                aria-label={`Variation ${idx + 1} name`}
                value={v.name}
                onChange={(e) =>
                  onChange(
                    variations.map((row, i) =>
                      i === idx ? { ...row, name: e.target.value } : row
                    )
                  )
                }
                placeholder="e.g. Small, Medium, Large"
                className="sm:col-span-4 border border-white/15 bg-[#010200] px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="number"
                aria-label={`Variation ${idx + 1} price`}
                min={0}
                value={v.priceNaira}
                onChange={(e) =>
                  onChange(
                    variations.map((row, i) =>
                      i === idx
                        ? { ...row, priceNaira: Math.max(0, Number(e.target.value) || 0) }
                        : row
                    )
                  )
                }
                className="sm:col-span-3 border border-white/15 bg-[#010200] px-2.5 py-1.5 text-xs text-white"
              />
              <label className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-white">
                <input
                  type="checkbox"
                  checked={v.available}
                  onChange={(e) =>
                    onChange(
                      variations.map((row, i) =>
                        i === idx ? { ...row, available: e.target.checked } : row
                      )
                    )
                  }
                  className="accent-[#a40b07]"
                />
                In Stock
              </label>
              <label className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-[#fdd835]">
                <input
                  type="radio"
                  checked={Boolean(v.isDefault)}
                  onChange={() =>
                    onChange(
                      variations.map((row, i) => ({
                        ...row,
                        isDefault: i === idx,
                      }))
                    )
                  }
                />
                Default
              </label>
              <button
                type="button"
                onClick={() => onChange(variations.filter((_, i) => i !== idx))}
                className="sm:col-span-1 text-[10px] uppercase text-[#f4161c] hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddDishForm({
  categories,
  saving,
  onCreate,
}: {
  categories: MenuCategory[];
  saving: boolean;
  onCreate: (payload: {
    name: string;
    categoryId: string;
    priceNaira: number;
    description: string;
    image: string | null;
    available: boolean;
    variations?: MenuVariation[];
  }) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [price, setPrice] = useState("0");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [available, setAvailable] = useState(true);
  const [variations, setVariations] = useState<MenuVariation[]>([]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !categoryId) return;
    await onCreate({
      name: name.trim(),
      categoryId,
      priceNaira: Math.max(0, Number(price) || 0),
      description: description.trim(),
      image: image.trim() || null,
      available,
      ...(variations.length > 0 ? { variations } : {}),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-[#f4161c]/50 bg-[#090808] p-5"
    >
      <p className="eyebrow text-[#fdd835]">Create New Dish</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label className="block text-[10px] uppercase tracking-wider text-white/60">
            Meal Name *
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Peppered Snail"
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[10px] uppercase tracking-wider text-white/60">
            Category *
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[10px] uppercase tracking-wider text-white/60">
            Standard Price (₦ · 0 = Free)
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="flex items-end lg:col-span-2">
          <label className="flex items-center gap-2 text-xs text-white py-2">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#a40b07]"
            />
            Available Immediately
          </label>
        </div>

        <div className="sm:col-span-2 lg:col-span-6">
          <label className="block text-[10px] uppercase tracking-wider text-white/60">
            Description (Optional)
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief dish description..."
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="sm:col-span-2 lg:col-span-6">
          <DualImageInput value={image} onChange={setImage} />
        </div>
      </div>

      <VariationBuilder variations={variations} onChange={setVariations} />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || name.trim().length < 2}
          className="border border-[#f4161c] bg-[#a40b07] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#f4161c] disabled:opacity-50"
        >
          {saving ? "Creating Dish..." : "Create Menu Item"}
        </button>
      </div>
    </form>
  );
}

function DishAdminCard({
  item,
  categories,
  saving,
  onSave,
  onDelete,
}: {
  item: MenuItem;
  categories: MenuCategory[];
  saving: boolean;
  onSave: (updates: {
    name: string;
    categoryId: string;
    description: string;
    priceNaira: number;
    available: boolean;
    archived: boolean;
    image: string | null;
    variations: MenuVariation[];
  }) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [categoryId, setCategoryId] = useState(item.categoryId);
  const [description, setDescription] = useState(item.description ?? "");
  const [price, setPrice] = useState(String(item.priceNaira));
  const [available, setAvailable] = useState(item.available);
  const [archived, setArchived] = useState(Boolean(item.archived));
  const [image, setImage] = useState(item.image ?? "");
  const [variations, setVariations] = useState<MenuVariation[]>(
    getActiveVariations(item)
  );
  const [showVariations, setShowVariations] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const buildPayload = (overrides?: Partial<{ available: boolean; archived: boolean }>) => ({
    name: name.trim() || item.name,
    categoryId,
    description: description.trim(),
    priceNaira: Math.max(0, Number(price) || 0),
    available: overrides?.available ?? available,
    archived: overrides?.archived ?? archived,
    image: image.trim() || null,
    variations,
  });

  return (
    <div
      className={`border p-4 space-y-4 ${
        archived
          ? "border-white/10 bg-[#050505] opacity-75"
          : !available
          ? "border-[#f4161c]/45 bg-[#090808]"
          : "border-white/10 bg-[#090808]"
      }`}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-3 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                item.priceNaira <= 0 && variations.length === 0
                  ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                  : "border-white/15 bg-[#010200] text-white/60"
              }`}
            >
              {variations.length > 0
                ? `${variations.length} Sizes`
                : formatMenuPrice(item.priceNaira)}
            </span>

            {archived ? (
              <span className="border border-white/20 px-1.5 py-0.5 text-[9px] uppercase text-white/60">
                Archived
              </span>
            ) : !available ? (
              <span className="border border-[#f4161c]/70 bg-[#f4161c]/15 px-1.5 py-0.5 text-[9px] uppercase text-[#f4161c]">
                Out of Stock
              </span>
            ) : null}

            <select
              aria-label={`Category for ${item.name}`}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="border border-white/15 bg-[#010200] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#fdd835]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.shortName}
                </option>
              ))}
            </select>
          </div>
          <input
            aria-label={`Name for ${item.name}`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-white/15 bg-[#010200] px-3 py-2 font-display text-base font-bold text-white"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-[10px] uppercase tracking-wider text-white/50">
            Standard Price (₦)
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[10px] uppercase tracking-wider text-white/50">
            Description
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="mt-1 w-full border border-white/15 bg-[#010200] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="lg:col-span-4">
          <DualImageInput value={image} onChange={setImage} label="Image (Upload / URL)" />
        </div>
      </div>

      {/* Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const nextAvail = !available;
              setAvailable(nextAvail);
              onSave(buildPayload({ available: nextAvail }));
            }}
            className={`border px-3 py-1.5 text-[11px] uppercase tracking-wider ${
              available
                ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                : "border-[#f4161c] bg-[#f4161c]/15 text-[#f4161c]"
            }`}
          >
            {available ? "In Stock (Click to Mark Out)" : "Out of Stock (Click to Restore)"}
          </button>

          <button
            type="button"
            onClick={() => setShowVariations((v) => !v)}
            className="border border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#fdd835] hover:border-[#fdd835]"
          >
            {showVariations
              ? "Hide Portions"
              : `Portions / Sizes (${variations.length})`}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(buildPayload())}
            className="border border-[#f4161c] bg-[#a40b07] px-4 py-1.5 text-xs uppercase tracking-[0.1em] text-white hover:bg-[#f4161c]"
          >
            Save Dish
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const nextArch = !archived;
              setArchived(nextArch);
              onSave(buildPayload({ archived: nextArch }));
            }}
            className="border border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#c7c7c7] hover:text-white"
          >
            {archived ? "Restore" : "Archive"}
          </button>

          {confirmDelete ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setConfirmDelete(false);
                onDelete();
              }}
              className="border border-[#f4161c] bg-[#f4161c] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-white"
            >
              Confirm Delete
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmDelete(true)}
              className="border border-white/20 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-white/60 hover:border-[#f4161c] hover:text-white"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {showVariations && (
        <VariationBuilder variations={variations} onChange={setVariations} />
      )}
    </div>
  );
}
