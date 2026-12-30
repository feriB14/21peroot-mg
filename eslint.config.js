import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['node_modules', 'output', 'public'] },
  ...tseslint.configs.recommended,
  { files: ['src/custom/**'], rules: { '@typescript-eslint/no-unused-vars': 'off' } },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      // Determinisme: animasi hanya boleh bergantung pada nomor frame.
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: 'Pakai random() dari remotion.' },
        { object: 'Date', property: 'now', message: 'Pakai useCurrentFrame().' }],
    },
  },
);
