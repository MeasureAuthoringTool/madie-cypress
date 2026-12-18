// Add this to the pipeline-level `post { always { ... } }` block. The reporter
// reads artifacts/staged-ci from staged selections and never fails the build
// when an artifact is absent or partial. It writes CSV, JSON, and browser-ready
// HTML summaries into ci-artifacts/. Run it in the Cypress image because the
// Jenkins host does not provide npm.
script {
  try {
    docker.image("${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest").inside('-u 0') {
      sh 'npm run report:ci'
    }
  } catch (e) {
    echo "CI report generation did not complete: ${e}"
  }
}
archiveArtifacts artifacts: 'ci-artifacts/*', allowEmptyArchive: true, onlyIfSuccessful: false
