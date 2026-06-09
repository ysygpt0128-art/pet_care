"use client";

import Image from "next/image";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Menu,
  PawPrint,
  Phone,
  X
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  PET_TYPES,
  QUICK_PET_TYPES,
  QUICK_SERVICE_TYPES,
  SERVICE_TYPES,
  VISIT_TIMES
} from "@/lib/booking-options";

type BookingFormState = {
  ownerName: string;
  ownerPhone: string;
  petName: string;
  petType: string;
  serviceType: string;
  visitTime: string;
  preferredDate: string;
  notes: string;
};

type StatusMessage = {
  tone: "success" | "error";
  text: string;
} | null;

const containerClass = "mx-auto w-[min(1160px,calc(100%_-_32px))]";
const sectionClass = "py-16 md:py-20";
const labelClass = "mb-3 inline-flex text-sm font-black text-mint-strong";
const inputClass =
  "min-h-11 w-full rounded-card border border-line bg-white px-3 text-ink transition focus:border-mint-strong focus:shadow-[0_0_0_4px_rgba(47,154,130,0.14)]";
const fieldLabelClass = "text-[13px] font-extrabold text-muted";
const primaryButtonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-coral px-5 font-extrabold text-white shadow-[0_12px_26px_rgba(255,113,95,0.26)] transition hover:-translate-y-0.5 hover:bg-[#ef604f] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0";
const outlineButtonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 font-extrabold text-mint-strong transition hover:-translate-y-0.5 hover:border-mint-strong hover:shadow-[0_10px_24px_rgba(47,154,130,0.12)]";

const initialBookingForm: BookingFormState = {
  ownerName: "",
  ownerPhone: "",
  petName: "",
  petType: "小型犬",
  serviceType: "基础香氛洗护",
  visitTime: "今天 14:00 - 16:00",
  preferredDate: "",
  notes: ""
};

const trustItems = [
  ["1:1", "每只宠物独立记录毛发、皮肤和情绪状态。"],
  ["38℃", "洗护水温和烘干风温按体型、毛量动态调整。"],
  ["30min", "接宠前预留整理反馈时间，不让主人白等。"],
  ["7天", "护理后 7 天内可咨询居家梳毛和皮肤观察。"]
];

const serviceCards = [
  {
    tag: "日常洗护",
    title: "基础香氛洗护",
    text: "适合定期清洁、去味和轻度打结宠物，包含洗澡、吹干、耳部与足底基础整理。",
    points: ["低敏浴液可选", "爪垫清洁护理", "接宠前状态反馈"],
    className: "bg-white"
  },
  {
    tag: "造型修剪",
    title: "美容精修套餐",
    text: "面部、身体、尾部和四肢按品种与主人喜好修剪，适合需要清爽造型的犬猫。",
    points: ["到店沟通造型长度", "重点部位打薄修边", "完成后拍照确认"],
    className: "bg-[#f7fcff]"
  },
  {
    tag: "专项护理",
    title: "皮毛舒缓调理",
    text: "针对换毛、毛躁、皮屑和轻度敏感状态，使用分段清洁与滋养护理减轻不适感。",
    points: ["梳毛去浮毛", "护理乳停留养护", "居家护理建议"],
    className: "bg-[#fffaf2]"
  }
];

const priceRows = [
  ["小型犬", "5kg 以下，短毛或常规毛量", "¥79 起", "¥168 起"],
  ["中大型犬", "按体型、毛量和烘干时长计价", "¥128 起", "¥258 起"],
  ["猫咪", "需提前说明性格和洗护经历", "¥138 起", "¥238 起"],
  ["专项护理", "去浮毛、护爪、皮毛调理等", "¥39 起", "按需报价"]
];

const processSteps = [
  ["状态沟通", "确认年龄、皮肤、疫苗、怕吹风程度和过往洗护经验。"],
  ["梳理清洁", "先开结去浮毛，再分区清洗，减少拉扯和重复冲洗。"],
  ["温控烘干", "按毛量调整风力和距离，敏感宠物可分段休息。"],
  ["接宠反馈", "说明护理结果、皮肤观察和下一次建议护理间隔。"]
];

const studioSlides = [
  {
    src: "/assets/studio-reception.png",
    alt: "高端宠物洗护店的接待台、产品陈列和主人等候区",
    label: "查看接待等候区"
  },
  {
    src: "/assets/studio-wash-area.png",
    alt: "高端宠物洗护店内玻璃分隔的可视化洗护区",
    label: "查看可视化洗护区"
  },
  {
    src: "/assets/studio-drying-rest.png",
    alt: "高端宠物洗护店内低噪烘干、精修和休息区域",
    label: "查看低噪烘干休息区"
  }
];

const studioItems = [
  [
    "可视化护洗区",
    "主人可在休息区等待，护理师会根据宠物状态及时沟通，不让等待变成猜测。"
  ],
  [
    "分区清洁与消毒",
    "浴巾、工具和台面按宠物分开处理，减少交叉使用带来的不适和顾虑。"
  ],
  [
    "低噪等待角",
    "胆小或年纪较大的宠物可以在安静区域短暂休息，再继续后续护理步骤。"
  ]
];

function formatToday() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function Field({
  label,
  htmlFor,
  children,
  className = ""
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid gap-1.5 ${className}`}>
      <label className={fieldLabelClass} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}

function SectionHead({
  label,
  title,
  text,
  action
}: {
  label: string;
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 grid items-end gap-7 md:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <span className={labelClass}>{label}</span>
        <h2 className="m-0 text-3xl font-black leading-tight text-ink md:text-[42px]">
          {title}
        </h2>
        {text ? (
          <p className="mt-3 max-w-xl text-base leading-8 text-muted">{text}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap gap-3">{action}</div> : null}
    </div>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navLinks = [
    ["#services", "护洗服务"],
    ["#prices", "价目套餐"],
    ["#process", "护理流程"],
    ["#booking", "到店预约"]
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line/90 bg-white/95 backdrop-blur-xl">
      <div className={`${containerClass} flex min-h-[72px] items-center justify-between gap-4`}>
        <a
          className="inline-flex items-center gap-2.5 whitespace-nowrap font-extrabold text-ink"
          href="#home"
          aria-label="绒绒宠护首页"
          onClick={() => setMenuOpen(false)}
        >
          <span className="grid size-[38px] place-items-center rounded-full bg-mint text-mint-strong">
            <PawPrint aria-hidden="true" size={21} />
          </span>
          <span>
            绒绒宠护
            <small className="mt-0.5 block text-xs font-bold text-muted">
              宠物护洗美容店
            </small>
          </span>
        </a>

        <nav
          className={`absolute left-0 right-0 top-full grid gap-1 border-b border-line bg-white px-5 py-4 text-[15px] font-extrabold text-ink-soft shadow-card transition lg:static lg:flex lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none ${
            menuOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0 lg:pointer-events-auto lg:translate-y-0 lg:opacity-100"
          }`}
          aria-label="主导航"
        >
          {navLinks.map(([href, text]) => (
            <a
              key={href}
              className="rounded-card px-2 py-3 hover:bg-mint/70 lg:relative lg:px-0 lg:py-2 lg:after:absolute lg:after:bottom-0.5 lg:after:left-0 lg:after:right-0 lg:after:h-0.5 lg:after:origin-left lg:after:scale-x-0 lg:after:bg-coral lg:after:transition lg:hover:bg-transparent lg:hover:after:scale-x-100"
              href={href}
              onClick={() => setMenuOpen(false)}
            >
              {text}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            className="hidden items-center gap-1.5 whitespace-nowrap text-[15px] font-black text-mint-strong sm:inline-flex"
            href="tel:021-66886688"
          >
            <Phone size={17} aria-hidden="true" />
            021-6688 6688
          </a>
          <button
            className="inline-grid size-[42px] place-items-center rounded-card border border-line bg-white text-ink lg:hidden"
            type="button"
            aria-label={menuOpen ? "关闭导航" : "打开导航"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      className="relative isolate flex min-h-[clamp(420px,calc(100svh-136px),720px)] items-center overflow-hidden"
      aria-labelledby="hero-title"
    >
      <Image
        className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
        src="/assets/pet-spa-hero.png"
        alt="明亮宠物洗护美容店内，护理师温柔照顾一只干净蓬松的小狗"
        fill
        priority
        sizes="100vw"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(14,38,33,0.82)_0%,rgba(14,38,33,0.56)_42%,rgba(14,38,33,0.16)_76%),linear-gradient(0deg,rgba(14,38,33,0.32)_0%,rgba(14,38,33,0)_46%)]" />
      <div className={`${containerClass} py-10`}>
        <div className="w-[min(610px,100%)] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.24)]">
          <p className="mb-3.5 text-[15px] font-extrabold text-mint">
            宠物护洗 · 美容修剪 · 皮毛护理
          </p>
          <h1
            id="hero-title"
            className="mb-5 text-[clamp(42px,9vw,64px)] font-black leading-[1.04]"
          >
            毛孩子洗得舒服，
            <br />
            主人接得放心
          </h1>
          <p className="mb-7 max-w-xl text-lg leading-8 text-white/90">
            透明护理流程、独立毛发记录、低噪烘干环境，让洗护从紧张的必要事项变成一次舒服的整理。
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a className={primaryButtonClass} href="#booking">
              <CalendarCheck size={18} aria-hidden="true" />
              立即预约
            </a>
            <a
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/50 bg-white/10 px-5 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
              href="#prices"
            >
              查看价格
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuickBooking({
  today,
  onQuickSubmit
}: {
  today: string;
  onQuickSubmit: (data: Pick<BookingFormState, "petType" | "serviceType" | "visitTime" | "preferredDate">) => void;
}) {
  const [quickPet, setQuickPet] = useState("小型犬");
  const [quickService, setQuickService] = useState("基础香氛洗护");
  const [quickDate, setQuickDate] = useState("");
  const [quickTime, setQuickTime] = useState("今天 14:00 - 16:00");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onQuickSubmit({
      petType: quickPet,
      serviceType: quickService,
      visitTime: quickTime,
      preferredDate: quickDate
    });
  }

  return (
    <section className="relative z-[3] border-b border-line bg-white" aria-label="快速预约">
      <div className={`${containerClass} py-4`}>
        <form
          className="grid items-end gap-3 md:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
          onSubmit={handleSubmit}
        >
          <Field label="宠物" htmlFor="quickPet">
            <select
              className={inputClass}
              id="quickPet"
              name="pet"
              value={quickPet}
              onChange={(event) => setQuickPet(event.target.value)}
            >
              {QUICK_PET_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </Field>
          <Field label="项目" htmlFor="quickService">
            <select
              className={inputClass}
              id="quickService"
              name="service"
              value={quickService}
              onChange={(event) => setQuickService(event.target.value)}
            >
              {QUICK_SERVICE_TYPES.map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          </Field>
          <Field label="日期" htmlFor="quickDate">
            <input
              className={inputClass}
              id="quickDate"
              name="date"
              type="date"
              min={today}
              value={quickDate}
              onChange={(event) => setQuickDate(event.target.value)}
            />
          </Field>
          <Field label="时间" htmlFor="quickTime">
            <select
              className={inputClass}
              id="quickTime"
              name="time"
              value={quickTime}
              onChange={(event) => setQuickTime(event.target.value)}
            >
              {VISIT_TIMES.map((time) => (
                <option key={time}>{time}</option>
              ))}
            </select>
          </Field>
          <button className={`${outlineButtonClass} md:col-span-2 lg:col-span-1`} type="submit">
            锁定到店时间
          </button>
        </form>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className={`${sectionClass} bg-page`} aria-labelledby="trust-title">
      <div className={containerClass}>
        <SectionHead
          label="安心细节"
          title="护洗前后都看得见"
          text="我们把每一次洗护拆成可以解释、可以追踪、可以复盘的步骤，让护理师和主人都更安心。"
        />
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map(([number, text]) => (
            <div key={number} className="rounded-card border border-line bg-white p-5">
              <span className="mb-1.5 block text-3xl font-black text-mint-strong">
                {number}
              </span>
              <p className="m-0 leading-7 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section
      className={`${sectionClass} bg-white`}
      id="services"
      aria-labelledby="services-title"
    >
      <div className={containerClass}>
        <SectionHead
          label="护洗服务"
          title="按宠物状态选择护理"
          text="短毛、长毛、敏感皮肤和换毛期都有不同处理方式，护理师会在到店时二次确认。"
          action={
            <a className={outlineButtonClass} href="#booking">
              咨询可预约时段
            </a>
          }
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {serviceCards.map((card) => (
            <article
              key={card.title}
              className={`grid min-h-60 rounded-card border border-line p-6 shadow-[0_10px_28px_rgba(23,35,31,0.06)] ${card.className}`}
            >
              <span className="inline-flex h-7 w-fit items-center rounded-full bg-mint px-2.5 text-[13px] font-black text-mint-strong">
                {card.tag}
              </span>
              <h3 className="mb-2.5 mt-4 text-[22px] font-black leading-snug text-ink">
                {card.title}
              </h3>
              <p className="mb-5 leading-8 text-muted">{card.text}</p>
              <ul className="mt-auto grid gap-2 p-0 text-sm font-bold text-ink-soft">
                {card.points.map((point) => (
                  <li key={point} className="relative list-none pl-5 before:absolute before:left-0 before:top-[0.7em] before:size-1.5 before:rounded-full before:bg-coral">
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricesSection() {
  return (
    <section
      className={`${sectionClass} bg-page`}
      id="prices"
      aria-labelledby="prices-title"
    >
      <div className={containerClass}>
        <SectionHead
          label="价目套餐"
          title="价格清楚，到店再确认毛量"
          text="以下为常规参考价。毛结、体型超重、攻击性安抚和特殊护理会在服务前单独确认。"
        />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <div
            className="overflow-hidden rounded-card border border-line bg-white"
            role="table"
            aria-label="宠物护洗价格"
          >
            <div
              className="grid grid-cols-[1fr_96px_96px] gap-3 bg-mint px-4 py-4 text-sm font-black text-ink sm:grid-cols-[1fr_120px_120px] sm:px-5"
              role="row"
            >
              <span role="columnheader">项目</span>
              <span role="columnheader">基础洗护</span>
              <span role="columnheader">美容精修</span>
            </div>
            {priceRows.map(([title, note, basic, beauty]) => (
              <div
                className="grid grid-cols-[1fr_96px_96px] items-center gap-3 border-t border-line px-4 py-4 sm:grid-cols-[1fr_120px_120px] sm:px-5"
                key={title}
                role="row"
              >
                <span className="font-black" role="cell">
                  {title}
                  <span className="mt-1 block text-[13px] font-semibold text-muted">
                    {note}
                  </span>
                </span>
                <span
                  className="whitespace-nowrap text-lg font-black text-mint-strong sm:text-xl"
                  role="cell"
                >
                  {basic}
                </span>
                <span
                  className="whitespace-nowrap text-lg font-black text-mint-strong sm:text-xl"
                  role="cell"
                >
                  {beauty}
                </span>
              </div>
            ))}
          </div>

          <aside className="rounded-card bg-ink p-6 text-white shadow-soft" aria-label="会员护理包">
            <h3 className="mb-3 text-2xl font-black">月度轻护理包</h3>
            <p className="mb-5 leading-8 text-white/75">
              适合需要稳定洗护节奏的家庭。每月 2 次基础洗护，附一次爪垫护理和接送提醒。
            </p>
            <ul className="grid gap-3 p-0">
              {["同一宠物专属护理记录", "工作日错峰预约优先", "换毛期免费加 10 分钟梳毛"].map(
                (item) => (
                  <li key={item} className="flex list-none gap-2.5 leading-7 text-white/90 before:mt-2 before:size-2.5 before:shrink-0 before:rounded-full before:border-2 before:border-gold">
                    {item}
                  </li>
                )
              )}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section
      className={`${sectionClass} bg-white`}
      id="process"
      aria-labelledby="process-title"
    >
      <div className={containerClass}>
        <SectionHead
          label="护理流程"
          title="到店之后不慌不赶"
          text="护理流程按宠物耐受度调整，不强行赶时间，先稳定情绪，再完成清洁和造型。"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map(([title, text], index) => (
            <article
              className="min-h-44 rounded-card border border-line bg-white p-6"
              key={title}
            >
              <span className="mb-5 inline-flex text-[15px] font-black text-coral">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-2.5 text-xl font-black">{title}</h3>
              <p className="m-0 leading-7 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function StudioCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const handleChange = () => setReducedMotion(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || studioSlides.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % studioSlides.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  function showSlide(nextIndex: number) {
    setIndex((nextIndex + studioSlides.length) % studioSlides.length);
  }

  return (
    <div
      className="relative overflow-hidden rounded-card bg-ink shadow-soft"
      aria-label="门店环境图片轮播"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-[420ms] ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {studioSlides.map((slide) => (
          <figure className="m-0 min-w-full" key={slide.src}>
            <Image
              className="aspect-[4/3] w-full object-cover"
              src={slide.src}
              alt={slide.alt}
              width={900}
              height={675}
              sizes="(min-width: 1024px) 550px, calc(100vw - 32px)"
            />
          </figure>
        ))}
      </div>
      <button
        className="absolute left-3 top-1/2 grid size-[42px] -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-ink/45 text-white transition hover:scale-105 hover:bg-ink/70"
        type="button"
        aria-label="上一张门店环境图片"
        onClick={() => showSlide(index - 1)}
      >
        <ChevronLeft aria-hidden="true" size={26} />
      </button>
      <button
        className="absolute right-3 top-1/2 grid size-[42px] -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-ink/45 text-white transition hover:scale-105 hover:bg-ink/70"
        type="button"
        aria-label="下一张门店环境图片"
        onClick={() => showSlide(index + 1)}
      >
        <ChevronRight aria-hidden="true" size={26} />
      </button>
      <div className="absolute bottom-3.5 left-0 right-0 flex justify-center gap-2" aria-label="选择门店环境图片">
        {studioSlides.map((slide, slideIndex) => (
          <button
            className={`size-2.5 rounded-full border border-white/75 ${
              slideIndex === index ? "bg-coral" : "bg-white/45"
            }`}
            key={slide.src}
            type="button"
            aria-label={slide.label}
            aria-current={slideIndex === index}
            onClick={() => showSlide(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
}

function StudioSection() {
  return (
    <section className={`${sectionClass} bg-coral-soft`} aria-labelledby="studio-title">
      <div className={containerClass}>
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <StudioCarousel />
          <div className="grid gap-4">
            <div>
              <span className={labelClass}>门店环境</span>
              <h2 id="studio-title" className="m-0 text-3xl font-black leading-tight md:text-[42px]">
                开放、明亮、少一点压力
              </h2>
            </div>
            {studioItems.map(([title, text]) => (
              <div className="rounded-card border border-line bg-white p-5" key={title}>
                <h3 className="mb-1.5 text-xl font-black">{title}</h3>
                <p className="m-0 leading-7 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BookingSection({
  form,
  status,
  submitting,
  onChange,
  onSubmit
}: {
  form: BookingFormState;
  status: StatusMessage;
  submitting: boolean;
  onChange: (patch: Partial<BookingFormState>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section
      className={`${sectionClass} bg-white`}
      id="booking"
      aria-labelledby="booking-title"
    >
      <div className={containerClass}>
        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(320px,1.15fr)]">
          <aside className="rounded-card border border-line bg-white p-6 shadow-card">
            <span className={labelClass}>到店预约</span>
            <h2 id="booking-title" className="mb-5 text-3xl font-black leading-tight md:text-4xl">
              今天想给它安排哪种护理？
            </h2>
            <ul className="mb-6 grid gap-4 p-0">
              {[
                ["门店地址", "上海市宜川路街道陕西路 1620 号"],
                ["营业时间", "周一至周日 10:00 - 20:00"],
                ["联系电话", "021-6688 6688"]
              ].map(([title, value]) => (
                <li className="list-none border-b border-line pb-4 last:border-b-0 last:pb-0" key={title}>
                  <strong className="mb-1 block text-ink">{title}</strong>
                  <span className="leading-7 text-muted">{value}</span>
                </li>
              ))}
            </ul>
            <figure className="mb-5 overflow-hidden rounded-card border border-line bg-mint">
              <Image
                src="/assets/store-location-map.png"
                alt="绒绒宠护门店位置地图，标注上海市宜川路街道陕西路 1620 号"
                width={900}
                height={620}
                sizes="(min-width: 1024px) 430px, calc(100vw - 80px)"
              />
            </figure>
            <p className="m-0 rounded-card bg-coral-soft p-4 leading-7 text-ink-soft">
              首次到店建议提前 10 分钟到达，方便护理师了解宠物性格、毛结和皮肤状态。
            </p>
          </aside>

          <div className="rounded-card border border-line bg-white p-6 shadow-card">
            <h3 className="mb-5 text-2xl font-black">预约信息</h3>
            <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
              <Field label="主人姓名" htmlFor="ownerName">
                <input
                  className={inputClass}
                  id="ownerName"
                  name="ownerName"
                  autoComplete="name"
                  required
                  value={form.ownerName}
                  onChange={(event) => onChange({ ownerName: event.target.value })}
                />
              </Field>
              <Field label="联系电话" htmlFor="ownerPhone">
                <input
                  className={inputClass}
                  id="ownerPhone"
                  name="ownerPhone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={form.ownerPhone}
                  onChange={(event) => onChange({ ownerPhone: event.target.value })}
                />
              </Field>
              <Field label="宠物名字" htmlFor="petName">
                <input
                  className={inputClass}
                  id="petName"
                  name="petName"
                  required
                  value={form.petName}
                  onChange={(event) => onChange({ petName: event.target.value })}
                />
              </Field>
              <Field label="宠物类型" htmlFor="petType">
                <select
                  className={inputClass}
                  id="petType"
                  name="petType"
                  value={form.petType}
                  onChange={(event) => onChange({ petType: event.target.value })}
                >
                  {PET_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
              <Field label="护理项目" htmlFor="serviceType">
                <select
                  className={inputClass}
                  id="serviceType"
                  name="serviceType"
                  value={form.serviceType}
                  onChange={(event) => onChange({ serviceType: event.target.value })}
                >
                  {SERVICE_TYPES.map((service) => (
                    <option key={service}>{service}</option>
                  ))}
                </select>
              </Field>
              <Field label="到店时段" htmlFor="visitTime">
                <select
                  className={inputClass}
                  id="visitTime"
                  name="visitTime"
                  value={form.visitTime}
                  onChange={(event) => onChange({ visitTime: event.target.value })}
                >
                  {VISIT_TIMES.map((time) => (
                    <option key={time}>{time}</option>
                  ))}
                </select>
              </Field>
              <Field className="md:col-span-2" label="宠物状态备注" htmlFor="notes">
                <textarea
                  className={`${inputClass} min-h-28 resize-y py-3`}
                  id="notes"
                  name="notes"
                  placeholder="例如：怕吹风、皮肤敏感、尾巴容易打结、第一次洗护"
                  value={form.notes}
                  onChange={(event) => onChange({ notes: event.target.value })}
                />
              </Field>
              <input type="hidden" name="preferredDate" value={form.preferredDate} />
              <button
                className={`${primaryButtonClass} md:col-span-2`}
                type="submit"
                disabled={submitting}
              >
                <CalendarCheck size={18} aria-hidden="true" />
                {submitting ? "提交中..." : "提交预约意向"}
              </button>
              {status ? (
                <p
                  className={`m-0 rounded-card px-4 py-3 leading-7 md:col-span-2 ${
                    status.tone === "success"
                      ? "bg-mint text-ink-soft"
                      : "bg-coral-soft text-ink"
                  }`}
                >
                  {status.text}
                </p>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-ink py-6 text-white">
      <div className={`${containerClass} flex flex-wrap items-center justify-between gap-3 text-sm text-white/75`}>
        <span>
          <strong className="text-white">绒绒宠护</strong>｜宠物护洗、美容修剪、皮毛护理
        </span>
        <span>预约电话：021-6688 6688</span>
      </div>
    </footer>
  );
}

export function HomePage() {
  const today = useMemo(formatToday, []);
  const [form, setForm] = useState(initialBookingForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);

  function updateForm(patch: Partial<BookingFormState>) {
    setForm((current) => ({ ...current, ...patch }));
    setStatus(null);
  }

  function handleQuickSubmit(
    data: Pick<BookingFormState, "petType" | "serviceType" | "visitTime" | "preferredDate">
  ) {
    setForm((current) => ({
      ...current,
      ...data,
      notes: data.preferredDate
        ? `快速预约期望日期：${data.preferredDate}`
        : current.notes
    }));
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });
      const result = (await response.json()) as {
        booking?: { id: number; status: string; createdAt: string };
        error?: string;
      };

      if (!response.ok || !result.booking) {
        throw new Error(result.error || "预约暂时无法提交，请稍后再试。");
      }

      setStatus({
        tone: "success",
        text: `${form.petName || "你的宠物"} 的「${form.serviceType}」预约意向已记录，门店会按 ${form.visitTime} 的时段与你确认。预约编号：${result.booking.id}`
      });
      setForm(initialBookingForm);
    } catch (error) {
      setStatus({
        tone: "error",
        text: error instanceof Error ? error.message : "预约暂时无法提交，请稍后再试。"
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />
      <main id="home">
        <Hero />
        <QuickBooking today={today} onQuickSubmit={handleQuickSubmit} />
        <TrustSection />
        <ServicesSection />
        <PricesSection />
        <ProcessSection />
        <StudioSection />
        <BookingSection
          form={form}
          status={status}
          submitting={submitting}
          onChange={updateForm}
          onSubmit={handleSubmit}
        />
      </main>
      <Footer />
    </>
  );
}
