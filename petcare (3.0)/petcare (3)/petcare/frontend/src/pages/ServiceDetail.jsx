import React, { useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";

// Canonical service catalog (aligned with Booking slugs)
const CATALOG = [
	{
		slug: "veterinary",
		title: "Veterinary",
		hero: "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?q=80&w=1200&auto=format&fit=crop",
		desc: "Comprehensive pet healthcare: routine checkups, diagnostics, and treatment by qualified vets.",
		price: "From ₹500",
		features: [
			"General health checkups",
			"Diagnostics & lab tests",
			"Minor procedures",
			"Vaccination guidance",
			"Diet & wellness counseling",
		],
		includes: ["15–30 min consult", "Prescription if needed", "Follow-up summary"],
		faqs: [
			{
				q: "Do I need prior reports?",
				a: "Bring any previous medical records or prescriptions if available.",
			},
			{
				q: "Are medicines included?",
				a: "Medicines are billed separately if prescribed.",
			},
		],
	},
	{
		slug: "pet-training",
		title: "Pet Training",
		hero: "https://images.unsplash.com/photo-1534361960057-19889db9621e?q=80&w=1200&auto=format&fit=crop",
		desc: "Positive reinforcement-based training for obedience, socialization, and behavior correction.",
		price: "From ₹500",
		features: [
			"Basic to advanced levels",
			"Puppy socialization",
			"Leash & recall training",
			"Behavior correction",
		],
		includes: ["Certified trainer", "Progress tips", "Home practice plan"],
		faqs: [
			{
				q: "How long is a session?",
				a: "A typical session is 45–60 minutes.",
			},
			{
				q: "Do you train at home?",
				a: "Yes, subject to availability in your area.",
			},
		],
	},
	{
		slug: "pet-grooming",
		title: "Pet Grooming",
		hero: "https://images.unsplash.com/photo-1558944351-cf21f42122e1?q=80&w=1200&auto=format&fit=crop",
		desc: "Professional grooming for hygiene, comfort, and a shiny, healthy coat.",
		price: "From ₹500",
		features: [
			"Bath & brush",
			"Hair trim",
			"Nail & ear care",
			"De-shedding packages",
		],
		includes: ["Sanitized tools", "Skin/coat check", "Grooming report"],
		faqs: [
			{
				q: "Do you handle anxious pets?",
				a: "We follow low-stress handling and take breaks when needed.",
			},
		],
	},
	{
		slug: "pet-boarding",
		title: "Pet Boarding",
		hero: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200&auto=format&fit=crop",
		desc: "Safe, supervised stay with daily exercise, feeding, and routine updates.",
		price: "From ₹500/night",
		features: [
			"Clean kennels/rooms",
			"Playtime & walks",
			"Diet per instructions",
			"Photo/video updates",
		],
		includes: [
			"Dedicated caretaker",
			"Basic toys & bedding",
			"Hygiene & safety checks",
		],
		faqs: [
			{
				q: "Should I bring food?",
				a: "Recommended to avoid sudden diet changes. We can provide if needed.",
			},
		],
	},
	{
		slug: "pet-adoption",
		title: "Pet Adoption",
		hero: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200&auto=format&fit=crop",
		desc: "Find loving companions and change a life. Adoption support and guidance included.",
		price: "Free",
		features: [
			"Verified listings",
			"Adoption counseling",
			"Basic care advice",
		],
		includes: [
			"Owner connect",
			"Basic medical info (if available)",
		],
		faqs: [
			{
				q: "Any fees?",
				a: "We do not charge. Some owners may request reimbursement of vaccinations.",
			},
		],
	},
	{
		slug: "dog-walking",
		title: "Dog Walking",
		hero: "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1200&auto=format&fit=crop",
		desc: "Regular walks to keep your dog active, stimulated, and happy.",
		price: "From ₹500",
		features: [
			"15/30/60 min options",
			"Trained handlers",
			"Route tracking (where available)",
		],
		includes: ["On-time pick/drop", "Fresh water breaks"],
		faqs: [
			{
				q: "Will you handle reactive dogs?",
				a: "Yes, with prior behavior info and safe routes.",
			},
		],
	},
	{
		slug: "pet-sitting",
		title: "Pet Sitting",
		hero: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?q=80&w=1200&auto=format&fit=crop",
		desc: "At-home visits for feeding, litter, play, medicines, and companionship.",
		price: "From ₹500",
		features: [
			"1–2 visits/day",
			"Feeding & cleanup",
			"Play & enrichment",
		],
		includes: ["Photo updates", "Basic grooming on request"],
		faqs: [
			{
				q: "Do you do overnight?",
				a: "Limited availability; please mention in booking details.",
			},
		],
	},
	{
		slug: "pet-food-and-supplies",
		title: "Pet Food & Supplies",
		hero: "https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?q=80&w=1200&auto=format&fit=crop",
		desc: "Order food, toys, and essentials tailored to your pet’s needs.",
		price: "Varies",
		features: [
			"Curated products",
			"Diet guidance",
			"Fast delivery (areas only)",
		],
		includes: ["Order assistance", "Diet charts (on request)"],
		faqs: [
			{
				q: "Do you offer subscriptions?",
				a: "Yes, for select foods and litter.",
			},
		],
	},
	{
		slug: "emergency-care",
		title: "Emergency Care",
		hero: "https://images.unsplash.com/photo-1569931728448-cb0a9cfd887d?q=80&w=1200&auto=format&fit=crop",
		desc: "Urgent assistance routing to nearest available emergency providers.",
		price: "From ₹500",
		features: ["Triage guidance", "Fast routing", "Priority support"],
		includes: ["Initial checklist", "Nearby contacts"],
		faqs: [
			{
				q: "Is this a hospital?",
				a: "We facilitate and guide; critical care is handled by partner clinics.",
			},
		],
	},
	{
		slug: "vaccination",
		title: "Vaccination",
		hero: "https://images.unsplash.com/photo-1600959907703-1219b4d39296?q=80&w=1200&auto=format&fit=crop",
		desc: "Core and non-core vaccines to protect your pet from major diseases.",
		price: "From ₹500",
		features: ["Schedule planning", "Booster reminders", "Vaccine records"],
		includes: ["Digital record", "Next due date reminders"],
		faqs: [
			{
				q: "What should I bring?",
				a: "Previous vaccine records and any existing prescriptions.",
			},
		],
	},
];

export default function ServiceDetail() {
	const navigate = useNavigate();
	const { serviceId } = useParams();
	const { hash } = useLocation();

	const indexBySlug = useMemo(() => {
		const map = new Map();
		CATALOG.forEach((s, i) => map.set(s.slug, i));
		return map;
	}, []);

	// Smooth scroll to section by slug (from route param or hash)
	useEffect(() => {
		const targetSlug = serviceId || (hash ? hash.replace(/^#/, "") : "");
		if (!targetSlug) return;
		const el = document.getElementById(`svc-${targetSlug}`);
		if (el) {
			setTimeout(
				() => el.scrollIntoView({ behavior: "smooth", block: "start" }),
				50
			);
		}
	}, [serviceId, hash]);

	const goBook = (slug) => navigate(`/booking/${slug}`);

	return (
		<section
			style={{
				minHeight: "100vh",
				background:
					"linear-gradient(135deg,#fdfcfb 0%,#e2d1c3 100%)",
				padding: 20,
			}}
		>
			<div style={{ maxWidth: 1100, margin: "0 auto" }}>
				<div
					style={{
						background:
							"rgba(255,255,255,0.1)",
						backdropFilter: "blur(12px)",
						borderRadius: 16,
						padding: 24,
						boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
						marginBottom: 20,
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
					}}
				>
					<div>
						<h1 style={{ margin: 0, color: "#1f2937" }}>All Services</h1>
						<div
							style={{
								color: "#6b7280",
								marginTop: 4,
							}}
						>
							Details, pricing, features, and FAQs
						</div>
					</div>
					<Link
						to="/services"
						style={{
							textDecoration: "none",
							padding: "10px 14px",
							borderRadius: 10,
							background: "#A8D5BA",
							color: "#fff",
							fontWeight: 700,
						}}
					>
						⬅ Back to Services
					</Link>
				</div>

				{/* Quick jump nav */}
				<div
					style={{
						display: "flex",
						gap: 8,
						flexWrap: "wrap",
						marginBottom: 16,
					}}
				>
					{CATALOG.map((s) => (
						<a
							key={s.slug}
							href={`#${s.slug}`}
							style={{
								textDecoration: "none",
								padding: "8px 10px",
								borderRadius: 8,
								background: "rgba(255,255,255,0.85)",
								color: "#1f2937",
								border: "1px solid #e5e7eb",
							}}
						>
							{s.title}
						</a>
					))}
				</div>

				{/* Sections */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: 22,
					}}
				>
					{CATALOG.map((s, idx) => (
						<article
							id={`svc-${s.slug}`}
							key={s.slug}
							style={{
								background: "rgba(255,255,255,0.85)",
								borderRadius: 16,
								overflow: "hidden",
								boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
							}}
						>
							<div
								style={{
									display: "grid",
									gridTemplateColumns: "1.3fr 1fr",
									gap: 0,
								}}
							>
								<div style={{ padding: 20 }}>
									<h2
										id={s.slug}
										style={{
											marginTop: 0,
											marginBottom: 6,
											color: "#111827",
										}}
									>
										{s.title}
									</h2>
									<div
										style={{
											color: "#6b7280",
											marginBottom: 12,
										}}
									>
										{s.desc}
									</div>
									<div
										style={{
											fontWeight: 700,
											color: "#1f2937",
											marginBottom: 10,
										}}
									>
										{s.price}
									</div>
									<div
										style={{
											display: "grid",
											gridTemplateColumns: "1fr 1fr",
											gap: 10,
										}}
									>
										<div>
											<h4
												style={{
													margin: "8px 0",
													color: "#1f2937",
												}}
											>
												Features
											</h4>
											<ul
												style={{
													margin: 0,
													paddingLeft: 18,
													color: "#374151",
												}}
											>
												{s.features.map((f) => (
													<li key={f}>{f}</li>
												))}
											</ul>
										</div>
										<div>
											<h4
												style={{
													margin: "8px 0",
													color: "#1f2937",
												}}
											>
												Includes
											</h4>
											<ul
												style={{
													margin: 0,
													paddingLeft: 18,
													color: "#374151",
												}}
											>
												{s.includes.map((f) => (
													<li key={f}>{f}</li>
												))}
											</ul>
										</div>
									</div>

									{s.faqs?.length ? (
										<div style={{ marginTop: 12 }}>
											<h4
												style={{
													margin: "8px 0",
													color: "#1f2937",
												}}
											>
												FAQs
											</h4>
											<div
												style={{
													display: "grid",
													gap: 8,
												}}
											>
												{s.faqs.map((qa, i) => (
													<div
														key={i}
														style={{
															border: "1px solid #e5e7eb",
															borderRadius: 10,
															padding: 10,
															background: "#fff",
														}}
													>
														<div
															style={{
																fontWeight: 700,
																color: "#111827",
															}}
														>
															{qa.q}
														</div>
														<div
															style={{
																color: "#374151",
															}}
														>
															{qa.a}
														</div>
													</div>
												))}
											</div>
										</div>
									) : null}

									<div
										style={{
											display: "flex",
											gap: 10,
											marginTop: 16,
										}}
									>
										<button
											onClick={() => goBook(s.slug)}
											style={{
												padding: "10px 14px",
												borderRadius: 10,
												border: "none",
												background: "#d4af37",
												color: "#fff",
												cursor: "pointer",
												fontWeight: 700,
											}}
										>
											Book {s.title}
										</button>
										<a
											href="#top"
											style={{
												padding: "10px 14px",
												borderRadius: 10,
												border: "1px solid #e5e7eb",
												textDecoration: "none",
												color: "#374151",
											}}
										>
											↑ Back to top
										</a>
									</div>
								</div>
								<div
									style={{
										minHeight: 260,
										background: `url("${s.hero}") center/cover no-repeat`,
									}}
								/>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}

