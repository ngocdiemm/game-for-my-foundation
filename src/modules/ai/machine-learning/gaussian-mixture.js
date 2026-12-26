defineLesson({
  id: 'gaussian-mixture',
  label: 'Mixtures',
  title: 'A bit of both groups',
  icon: '<ellipse cx="15" cy="15" rx="11" ry="7" transform="rotate(-25 15 15)"/><ellipse cx="25" cy="22" rx="11" ry="7" transform="rotate(20 25 22)"/><circle cx="20" cy="18" r="1.500"/>',
  idea: 'k-means puts each patient into exactly one group. A <b>Gaussian mixture</b> says "80% group A, 20% group B". It describes the data as a sum of bell curves and fits them with the <b>EM algorithm</b>, which switches between guessing the groups and updating the curves. The hidden group is a first example of a <b>latent variable</b>.',
  medical:
    'A lab value often comes from two overlapping groups, healthy and ill. A mixture finds both curves without a diagnosis and says how sure it is for each patient.',
  formula: 'p(x) = Σₖ πₖ·N(x | μₖ, σₖ²)     rₖ = πₖ·N(x | μₖ, σₖ²) / p(x)',
  code: `from sklearn.mixture import GaussianMixture
models = [GaussianMixture(k, n_init=5, random_state=0).fit(X) for k in range(1, 7)]
best = min(models, key=lambda m: m.bic(X))
print(best.n_components, best.weights_)
r = best.predict_proba(X)      # responsibilities, one column per group`,
  reading: [
    'Dempster, Laird and Rubin (1977), Maximum Likelihood from Incomplete Data via the EM Algorithm',
    'https://doi.org/10.1111/j.2517-6161.1977.tb01600.x',
  ],
  exercise:
    'Draw 300 values from two overlapping normal distributions. Write the E-step and the M-step yourself and compare with sklearn.',
  quiz: {
    question: 'A patient has responsibilities 0.5 and 0.5 for two groups. What does this mean?',
    options: [
      'The value fits both groups equally well, so the group is unclear',
      'The patient has half of each disease',
      'The algorithm has failed',
    ],
    why: 'The model assumes that each patient comes from one group, but it cannot see which. The two numbers describe our knowledge, not the patient. Such a value simply lies where both curves, with their weights, are equally high.',
  },
  sections: [
    [
      'Soft instead of hard',
      `k-means gives each point to the nearest centre, even if it lies almost exactly between two. A <b>Gaussian mixture</b> gives a share to every group.
> Centres at 0 and 10, points at 1 and 4.9
> k-means: both points belong to 0
> Mixture: point 1 almost surely, point 4.9 only about half
It also learns the width and the size of each group. k-means knows only centres and acts as if all groups were equally wide and round.`,
      checkQuestion(
        'A point lies in the middle between two similar groups. What does a Gaussian mixture report?',
        'About 0.5 for each group',
        ['Only the nearest group', 'That the point is an outlier'],
        'Both groups explain the point equally well, so each gets about half. This shows openly that the case is unclear. k-means would have to choose one side and would hide the doubt.',
      ),
    ],
    [
      'A sum of bell curves',
      `Imagine that each patient is made in two steps. First a group k is drawn with probability πₖ. Then the value is drawn from the bell curve of that group. The density of all values is
= p(x) = Σₖ πₖ·N(x | μₖ, σₖ²)
The weights πₖ are the sizes of the groups. They are not negative and add up to 1.
> 0.6·N(0, 1) + 0.4·N(4, 1): two hills, the left one is higher (see figure)`,
      checkQuestion(
        'A mixture has three groups with π₁ = 0.5 and π₂ = 0.3. What is π₃?',
        '0.2',
        ['0.8', '1'],
        'Each patient comes from exactly one of the groups, so the weights add up to 1. What is left is 1 − 0.5 − 0.3 = 0.2. The value 0.8 is the sum of the first two groups.',
      ),
      graphFigure({
        label: 'Mixture density with its two weighted bell curves',
        x: [-4, 8],
        y: [0, 0.3],
        curves: [
          [(x) => 0.6 * 0.39894 * Math.exp((-x * x) / 2), 'var(--blue)', '6 5'],
          [(x) => 0.4 * 0.39894 * Math.exp(-((x - 4) ** 2) / 2), 'var(--blue)', '6 5'],
          [(x) => 0.39894 * (0.6 * Math.exp((-x * x) / 2) + 0.4 * Math.exp(-((x - 4) ** 2) / 2))],
        ],
      }),
    ],
    [
      'Responsibilities',
      `Which group does x come from? Use the rule of Bayes. The group size πₖ is the prior, the height of the curve is the likelihood:
= rₖ = πₖ·N(x | μₖ, σₖ²) / Σⱼ πⱼ·N(x | μⱼ, σⱼ²)
rₖ is the <b>responsibility</b> of group k for x.
> Curve heights at x: 0.3 and 0.1
> Equal sizes: r₁ = 0.15/(0.15 + 0.05) = 0.75
> Sizes 0.2 and 0.8: r₁ = 0.06/(0.06 + 0.08) = 0.43
A large group gets more of the unclear points.`,
      checkQuestion(
        'Two groups of equal size have the curve heights 0.4 and 0.1 at x. What is r₁?',
        '0.8',
        ['0.4', '0.2'],
        'Weight each height with its group size: 0.5·0.4 = 0.2 and 0.5·0.1 = 0.05. Divide the first by the sum: 0.2/0.25 = 0.8. If you stop at 0.2, you have not divided by the sum, so the shares do not add up to 1.',
      ),
    ],
    [
      'The EM algorithm',
      `If we knew the groups, fitting the curves would be easy, and the other way round. So take turns:
- <b>E-step</b>: compute all responsibilities with the current curves.
- <b>M-step</b>: update the curves, counting each point with its responsibility.
= μₖ = Σ rᵢₖ·xᵢ / Σ rᵢₖ     πₖ = Σ rᵢₖ / n
> Points 0, 2, 10 with r = 1, 0.5, 0
> μ = (0 + 1 + 0)/1.5 = 0.67, π = 1.5/3 = 0.5
The likelihood never falls, but EM can stop at a local optimum. So use several starts.`,
      checkQuestion(
        'What happens in the E-step?',
        'Each point gets its responsibilities from the current curves',
        ['Means and variances are updated', 'The number of groups is chosen'],
        'The curves stay fixed in this step, and we only ask how well each group explains each point. Updating means and variances is the M-step. The number of groups is set before EM starts.',
      ),
    ],
    [
      'How many groups?',
      `More groups always fit the training data better, so the likelihood alone cannot decide. The <b>BIC</b> adds a price for each parameter:
= BIC = m·ln n − 2·ln L
m is the number of parameters, n the number of patients, L the likelihood. The lowest BIC wins.
> n = 100, so ln n = 4.61
> 2 groups: m = 5, ln L = −210: 23 + 420 = 443
> 3 groups: m = 8, ln L = −208: 37 + 416 = 453
> Choose 2 groups. The better fit is not worth 3 more parameters`,
      checkQuestion(
        'The BIC is 512 for 1 group, 498 for 2 groups and 505 for 3 groups. Which do you choose?',
        '2 groups',
        ['1 group', '3 groups'],
        'The lowest BIC is the best balance between fit and number of parameters, and 498 is the lowest. A third group improves the fit a little, but its price is higher than the gain. BIC is not a score to maximise.',
      ),
    ],
    [
      'Hidden variables',
      `The group z of a patient exists in the model, but it is not in the data. Such a hidden quantity is a <b>latent variable</b>. To get the density of x, sum over all its values:
= p(x) = Σ p(z)·p(x | z)
This idea goes far. In a variational autoencoder (VAE), z is a list of numbers and a neural network turns z into an image. The sum becomes an integral that nobody can solve exactly, so the E-step is replaced by a second network.`,
      checkQuestion(
        'What is the latent variable in a Gaussian mixture?',
        'The hidden group of each patient',
        ['The measured value x', 'The number of patients n'],
        '"Latent" means hidden: the model uses the group to explain the value, but no column of the table shows it. We can only estimate it with responsibilities. The value x is measured, so it is observed and not latent.',
      ),
    ],
  ],
  problems: [
    () => {
      const w = pick([0.5, 0.2, 0.7, 0.8]),
        a = pick([0.1, 0.2, 0.3, 0.4]),
        b = pick([0.05, 0.15, 0.25]),
        u = w * a,
        v = (1 - w) * b;
      return numberProblem(
        `Group 1 has weight ${w}, group 2 has weight ${fmt(1 - w)}. At x their curves have the heights ${a} and ${b}. What is the responsibility of group 1?`,
        u / (u + v),
        `Weight each height with its group size: ${w}·${a} = ${fmt(u, 4)} and ${fmt(1 - w)}·${b} = ${fmt(v, 4)}. Then divide the first by the sum: ${fmt(u, 4)}/${fmt(u + v, 4)} = ${fmt(u / (u + v))}. The two responsibilities add up to 1.`,
        [v / (u + v), a / (a + b), u],
      );
    },
    () => {
      const x = [randInt(0, 3), randInt(4, 6), randInt(8, 12)],
        r = pick([
          [1, 0.5, 0],
          [0.9, 0.5, 0.1],
          [1, 0.8, 0.2],
        ]),
        total = r[0] + r[1] + r[2],
        s = x.reduce((sum, v, i) => sum + r[i] * v, 0);
      return numberProblem(
        `The points ${x.join(', ')} have responsibilities ${r.join(', ')} for group 1. What is its new mean after the M-step?`,
        s / total,
        `Count each point with its responsibility: ${x.map((v, i) => `${r[i]}·${v}`).join(' + ')} = ${fmt(s)}. Divide by the sum of the responsibilities, ${fmt(total)}, not by 3: ${fmt(s)}/${fmt(total)} = ${fmt(s / total)}.`,
        [s / 3, mean(x), s],
      );
    },
    () => {
      const n = pick([50, 100, 200, 400]),
        share = randInt(15, 85) / 100;
      return numberProblem(
        `The responsibilities of group 1 for all ${n} patients add up to ${fmt(n * share, 1)}. What is its new weight π₁?`,
        share,
        `The weight is the average responsibility: the sum divided by the number of patients, ${fmt(n * share, 1)}/${n} = ${fmt(share)}. In other words, about ${fmt(100 * share)}% of the patients belong to group 1.`,
        [1 - share, 0.5, n * share],
      );
    },
    () => {
      const n = pick([100, 200, 500]),
        l = randInt(200, 260),
        gain = pick([2, 3, 12, 15]),
        bic = (m, loss) => m * Math.log(n) + 2 * loss,
        [two, three] = [bic(5, l), bic(8, l - gain)],
        best = two < three ? 2 : 3;
      return textProblem(
        `${n} patients. 2 groups: 5 parameters, ln L = −${l}. 3 groups: 8 parameters, ln L = −${l - gain}. Which model has the better BIC?`,
        `${best} groups`,
        ['2 groups', '3 groups', 'Both are equal'],
        `Use m·ln n − 2·ln L with ln ${n} = ${fmt(Math.log(n))}. Two groups: ${fmt(5 * Math.log(n), 1)} + ${2 * l} = ${fmt(two, 1)}. Three groups: ${fmt(8 * Math.log(n), 1)} + ${2 * (l - gain)} = ${fmt(three, 1)}. The lower value wins, so here the third group is ${best === 3 ? '' : 'not '}worth its 3 extra parameters.`,
      );
    },
  ],
});
