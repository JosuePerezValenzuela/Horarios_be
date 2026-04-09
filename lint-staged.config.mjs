// lint-staged.config.mjs - Configuración de lint-staged
// https://github.com/lint-staged/lint-staged

export default {
  // Archivos TypeScript
  '*.ts': async filenames => {
    // Primero formatear con prettier
    const preCommit = ['pnpm', 'exec', 'prettier', '--write', ...filenames];
    await new Promise(resolve =>
      require('child_process').execSync(preCommit.join(' '), { stdio: 'inherit' }),
    );

    // Luego lint
    const lint = ['pnpm', 'exec', 'eslint', '--fix', ...filenames];
    await new Promise(resolve =>
      require('child_process').execSync(lint.join(' '), { stdio: 'inherit' }),
    );
    return '';
  },

  // Archivos JavaScript
  '*.js': async filenames => {
    const preCommit = ['pnpm', 'exec', 'prettier', '--write', ...filenames];
    await new Promise(resolve =>
      require('child_process').execSync(preCommit.join(' '), { stdio: 'inherit' }),
    );

    const lint = ['pnpm', 'exec', 'eslint', '--fix', ...filenames];
    await new Promise(resolve =>
      require('child_process').execSync(lint.join(' '), { stdio: 'inherit' }),
    );
    return '';
  },

  // Archivos JSON (solo prettier)
  '*.json': ['pnpm exec prettier --write'],

  // Archivos Markdown (solo prettier)
  '*.md': ['pnpm exec prettier --write'],
};
