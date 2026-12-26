/-
The short theorems of the essays, in Lean 4 without Mathlib.
Check with:  lean content/lean/Essays.lean
The pages read the statements from this file, from "-- begin x" to "-- proof".
-/
universe u v w

-- begin lawvere
theorem lawvere {A : Type u} {B : Type v} (f : A → A → B)
    (lists : ∀ g : A → B, ∃ a, f a = g) (t : B → B) :
    ∃ b, t b = b
-- proof
  := by
  obtain ⟨a, ha⟩ := lists (fun x => t (f x x))
  exact ⟨f a a, (congrFun ha a).symm⟩

-- begin cantor
theorem cantor {A : Type u} :
    ¬ ∃ f : A → A → Bool, ∀ g : A → Bool, ∃ a, f a = g
-- proof
  := by
  intro ⟨f, hf⟩
  obtain ⟨b, hb⟩ := lawvere f hf not
  cases b <;> cases hb

-- begin yablo
theorem yablo :
    ¬ ∃ S : Nat → Prop, ∀ i, S i ↔ ∀ k, k > i → ¬ S k
-- proof
  := by
  intro ⟨S, h⟩
  have none : ∀ i, ¬ S i := fun i hi =>
    (h i).1 hi (i + 1) (Nat.lt_succ_self i)
      ((h (i + 1)).2 fun k hk => (h i).1 hi k (Nat.lt_trans (Nat.lt_succ_self i) hk))
  exact none 0 ((h 0).2 fun k _ => none k)

-- begin lob
/-- What the proof needs to know about a theory and its box. -/
structure Theory where
  Sentence : Type
  Proves : Sentence → Prop
  imp : Sentence → Sentence → Sentence
  and : Sentence → Sentence → Sentence
  box : Sentence → Sentence
  mp : ∀ {a b}, Proves (imp a b) → Proves a → Proves b
  k : ∀ a b, Proves (imp a (imp b a))
  s : ∀ a b c, Proves (imp (imp a (imp b c)) (imp (imp a b) (imp a c)))
  pair : ∀ a b, Proves (imp a (imp b (and a b)))
  fst : ∀ a b, Proves (imp (and a b) a)
  snd : ∀ a b, Proves (imp (and a b) b)
  nec : ∀ {a}, Proves a → Proves (box a)
  dist : ∀ a b, Proves (imp (box (imp a b)) (imp (box a) (box b)))
  four : ∀ a, Proves (imp (box a) (box (box a)))
  /-- For every a there is a sentence that says "if I am provable, then a". -/
  diag : ∀ a, ∃ l, Proves (imp l (imp (box l) a)) ∧ Proves (imp (imp (box l) a) l)

theorem lob (T : Theory) (a : T.Sentence)
    (h : T.Proves (T.imp (T.box a) a)) : T.Proves a
-- proof
  := by
  have trans : ∀ {x y z}, T.Proves (T.imp x y) → T.Proves (T.imp y z) → T.Proves (T.imp x z) :=
    fun p q => T.mp (T.mp (T.s _ _ _) (T.mp (T.k _ _) q)) p
  obtain ⟨l, l1, l2⟩ := T.diag a
  have p1 : T.Proves (T.imp (T.box l) (T.box (T.imp (T.box l) a))) := T.mp (T.dist _ _) (T.nec l1)
  have p2 : T.Proves (T.imp (T.box l) (T.imp (T.box (T.box l)) (T.box a))) := trans p1 (T.dist _ _)
  have p3 : T.Proves (T.imp (T.box l) (T.box a)) := T.mp (T.mp (T.s _ _ _) p2) (T.four l)
  have p4 := trans p3 h
  exact T.mp p4 (T.nec (T.mp l2 p4))

-- begin fairbot
theorem fairbot (T : Theory) (a b : T.Sentence)
    (first : T.Proves (T.imp (T.box b) a))
    (second : T.Proves (T.imp (T.box a) b)) :
    T.Proves a ∧ T.Proves b
-- proof
  := by
  have trans : ∀ {x y z}, T.Proves (T.imp x y) → T.Proves (T.imp y z) → T.Proves (T.imp x z) :=
    fun p q => T.mp (T.mp (T.s _ _ _) (T.mp (T.k _ _) q)) p
  have ha : T.Proves (T.imp (T.box (T.and a b)) a) :=
    trans (T.mp (T.dist _ _) (T.nec (T.snd a b))) first
  have hb : T.Proves (T.imp (T.box (T.and a b)) b) :=
    trans (T.mp (T.dist _ _) (T.nec (T.fst a b))) second
  have hc := lob T (T.and a b) (T.mp (T.mp (T.s _ _ _) (trans ha (T.pair a b))) hb)
  exact ⟨T.mp (T.fst a b) hc, T.mp (T.snd a b) hc⟩

-- begin frege
theorem frege {D : Type u} (ε : (D → Prop) → D) :
    ¬ ∀ X Y, ε X = ε Y → X = Y
-- proof
  := by
  intro inj
  let R : D → Prop := fun d => ∃ X, d = ε X ∧ ¬ X d
  have no : ¬ R (ε R) := fun hr => by
    obtain ⟨X, e, hx⟩ := id hr
    exact hx (inj R X e ▸ hr)
  exact no ⟨R, rfl, no⟩

-- begin selfapp
inductive Ty where
  | base : Nat → Ty
  | arrow : Ty → Ty → Ty

inductive Term where
  | var : Nat → Term
  | app : Term → Term → Term
  | lam : Nat → Term → Term

/-- `Has Γ t τ`: in the context Γ, the term t has the type τ. -/
inductive Has : (Nat → Option Ty) → Term → Ty → Prop where
  | var {Γ x σ} : Γ x = some σ → Has Γ (.var x) σ
  | lam {Γ x t σ τ} :
      Has (fun y => if y = x then some σ else Γ y) t τ → Has Γ (.lam x t) (.arrow σ τ)
  | app {Γ f a σ τ} : Has Γ f (.arrow σ τ) → Has Γ a σ → Has Γ (.app f a) τ

theorem selfapp (Γ : Nat → Option Ty) (x : Nat) :
    ¬ ∃ τ, Has Γ (.app (.var x) (.var x)) τ
-- proof
  := by
  intro ⟨τ, h⟩
  cases h with
  | app hf ha =>
    cases hf with
    | var h1 => cases ha with
      | var h2 =>
        have e := Option.some.inj (h1.symm.trans h2)
        have := congrArg sizeOf e
        simp at this
        omega

-- begin interpreter
theorem interpreter (p : Nat → Nat → Nat)
    (closed : ∀ i, ∃ j, ∀ n, p j n = p i n + 1) :
    ¬ ∃ i, ∀ n, p i n = p n n
-- proof
  := by
  intro ⟨i, hi⟩
  obtain ⟨j, hj⟩ := closed i
  have h1 := hj j
  have h2 := hi j
  omega

-- begin viewpoint
theorem viewpoint {G : Type u} {V : Type v} {X : Type w} (move : G → V → V)
    (reach : ∀ a b, ∃ g, move g a = b)
    (f : V → X) (objective : ∀ g a, f (move g a) = f a) :
    ∀ a b, f a = f b
-- proof
  := by
  intro a b
  obtain ⟨g, hg⟩ := reach a b
  rw [← hg, objective]

-- begin putnam
theorem putnam {Q : Type u} {S : Type v} (n : Nat) (q : Nat → Q) (s : Nat → S)
    (different : ∀ i j, i ≤ n → j ≤ n → s i = s j → i = j) :
    ∃ f : S → Q, ∀ i, i ≤ n → f (s i) = q i
-- proof
  := by
  classical
  refine ⟨fun x => if h : ∃ i, i ≤ n ∧ s i = x then q h.choose else q 0, fun i hi => ?_⟩
  have h : ∃ j, j ≤ n ∧ s j = s i := ⟨i, hi, rfl⟩
  simp only [dite_eq_left h]
  rw [different _ _ h.choose_spec.1 hi h.choose_spec.2]

-- begin newman
theorem newman {X : Type u} {Y : Type v} (to : X → Y) (back : Y → X)
    (h : ∀ x, back (to x) = x) {I : Type w} (R : I → X → X → Prop) :
    ∃ S : I → Y → Y → Prop, ∀ i a b, R i a b ↔ S i (to a) (to b)
-- proof
  := by
  refine ⟨fun i y z => R i (back y) (back z), fun i a b => ?_⟩
  simp only [h]

-- begin sumaxiom
theorem sumaxiom {R : Type u} [Sub R] (attribution : (R → R) → R → R → R)
    (sum : ∀ f x r, attribution f x r = f x - f r)
    (f g : R → R) (x r : R) (hx : f x = g x) (hr : f r = g r) :
    attribution f x r = attribution g x r
-- proof
  := by
  rw [sum, sum, hx, hr]

-- begin represents
theorem represents {X : Type u} {H : Type v} {Y : Type w} [Nonempty Y] (state : X → H)
    (different : ∀ x y, state x = state y → x = y) (V : X → Y) :
    ∃ decode : H → Y, ∀ x, decode (state x) = V x
-- proof
  := by
  classical
  refine ⟨fun s => if h : ∃ x, state x = s then V h.choose else Classical.choice inferInstance, fun x => ?_⟩
  have h : ∃ y, state y = state x := ⟨x, rfl⟩
  simp only [dite_eq_left h]
  rw [different _ _ h.choose_spec]

#print axioms lawvere
#print axioms cantor
#print axioms yablo
#print axioms lob
#print axioms fairbot
#print axioms frege
#print axioms selfapp
#print axioms interpreter
#print axioms viewpoint
#print axioms putnam
#print axioms newman
#print axioms sumaxiom
#print axioms represents
